'use client';

import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils/cn';
import { INTERVAL_PRESETS, humanOffset } from '@/lib/scheduling/intervals';
import { WEEKDAYS, type WizardState, type WizardInterval } from './wizard-types';

export function StepRevisions({
  state,
  onChange,
}: {
  state: WizardState;
  onChange: (patch: Partial<WizardState>) => void;
}) {
  const selectedOffsets = new Set(state.intervals.map(iv => iv.offsetMinutes));

  function togglePreset(kind: 'hours' | 'days', offsetMinutes: number) {
    const exists = state.intervals.find(iv => iv.offsetMinutes === offsetMinutes);
    if (exists) {
      onChange({ intervals: state.intervals.filter(iv => iv.offsetMinutes !== offsetMinutes) });
    } else {
      onChange({
        intervals: [
          ...state.intervals,
          { tempId: crypto.randomUUID(), kind, offsetMinutes },
        ],
      });
    }
  }

  function addCustom() {
    onChange({
      intervals: [
        ...state.intervals,
        { tempId: crypto.randomUUID(), kind: 'days', offsetMinutes: 2160 }, // 36h default
      ],
    });
  }

  function updateInterval(tempId: string, patch: Partial<WizardInterval>) {
    onChange({
      intervals: state.intervals.map(iv => (iv.tempId === tempId ? { ...iv, ...patch } : iv)),
    });
  }

  function removeInterval(tempId: string) {
    onChange({ intervals: state.intervals.filter(iv => iv.tempId !== tempId) });
  }

  function toggleOffDay(iso: number) {
    const has = state.weeklyOffDays.includes(iso);
    onChange({
      weeklyOffDays: has
        ? state.weeklyOffDays.filter(d => d !== iso)
        : [...state.weeklyOffDays, iso].sort(),
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Revision intervals</h2>
        <p className="text-sm text-muted-foreground">
          Choose any combination. Each becomes a revision session per topic,
          scheduled relative to its learning date.
        </p>
      </div>

      <div className="space-y-2">
        <Label>Presets</Label>
        <div className="flex flex-wrap gap-2">
          {INTERVAL_PRESETS.map(preset => {
            const on = selectedOffsets.has(preset.offsetMinutes);
            return (
              <button
                key={preset.offsetMinutes}
                type="button"
                onClick={() => togglePreset(preset.kind, preset.offsetMinutes)}
                className={cn(
                  'px-3 py-1.5 text-sm rounded-full border transition-colors',
                  on
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background hover:bg-accent',
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Selected intervals</Label>
        {state.intervals.length === 0 && (
          <p className="text-sm text-muted-foreground">Select at least one from above.</p>
        )}
        <div className="space-y-2">
          {state.intervals.map(iv => (
            <div key={iv.tempId} className="flex items-center gap-2 rounded-md border p-2">
              <select
                className="h-8 rounded border border-input bg-background px-2 text-sm"
                value={iv.kind}
                onChange={e =>
                  updateInterval(iv.tempId, { kind: e.target.value as 'hours' | 'days' })
                }
              >
                <option value="hours">hours</option>
                <option value="days">days</option>
              </select>
              <Input
                type="number"
                min={1}
                step={1}
                className="h-8 w-24"
                value={
                  iv.kind === 'days'
                    ? iv.offsetMinutes / 1440
                    : iv.offsetMinutes / 60
                }
                onChange={e => {
                  const v = Math.max(1, +e.target.value || 1);
                  updateInterval(iv.tempId, {
                    offsetMinutes: iv.kind === 'days' ? v * 1440 : v * 60,
                  });
                }}
              />
              <span className="text-sm text-muted-foreground">
                {iv.kind === 'days' ? 'day(s)' : 'hour(s)'}
              </span>
              <span className="text-xs text-muted-foreground ml-auto">
                = {humanOffset(iv.kind, iv.offsetMinutes)}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive"
                onClick={() => removeInterval(iv.tempId)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
        <Button variant="outline" size="sm" onClick={addCustom}>
          <Plus className="h-4 w-4 mr-1.5" />
          Add custom interval
        </Button>
      </div>

      <div className="space-y-2">
        <Label>Weekly off-days</Label>
        <p className="text-xs text-muted-foreground">
          New-topic learning will not be scheduled on these days, while fixed due revisions still occur to protect retention.
        </p>
        <div className="flex flex-wrap gap-2">
          {WEEKDAYS.map(d => {
            const on = state.weeklyOffDays.includes(d.iso);
            return (
              <button
                key={d.iso}
                type="button"
                onClick={() => toggleOffDay(d.iso)}
                className={cn(
                  'w-14 h-9 text-sm rounded-md border transition-colors',
                  on
                    ? 'bg-destructive/10 text-destructive border-destructive/40'
                    : 'bg-background hover:bg-accent',
                )}
              >
                {d.short}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Study window start (optional)</Label>
          <Input
            type="time"
            value={state.studyWindowStart ?? ''}
            onChange={e => onChange({ studyWindowStart: e.target.value || null })}
          />
        </div>
        <div className="space-y-2">
          <Label>Study window end (optional)</Label>
          <Input
            type="time"
            value={state.studyWindowEnd ?? ''}
            onChange={e => onChange({ studyWindowEnd: e.target.value || null })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Anchor hour for time-based revisions</Label>
        <p className="text-xs text-muted-foreground">
          The hour of day used to compute exact due timestamps (e.g. 1-hour revisions).
        </p>
        <Input
          type="number"
          min={0}
          max={23}
          className="w-24"
          value={state.anchorHour}
          onChange={e =>
            onChange({ anchorHour: Math.max(0, Math.min(23, +e.target.value || 0)) })
          }
        />
        <span className="text-xs text-muted-foreground ml-2">
          {state.anchorHour.toString().padStart(2, '0')}:00
        </span>
      </div>
    </div>
  );
}