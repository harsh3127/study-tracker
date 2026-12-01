'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils/cn';
import type { WizardState } from './wizard-types';

const TIMEZONES = [
  'Asia/Kolkata',
  'Asia/Dubai',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Europe/London',
  'Europe/Paris',
  'America/New_York',
  'America/Los_Angeles',
  'Australia/Sydney',
  'UTC',
];

export function StepBasics({
  state,
  onChange,
}: {
  state: WizardState;
  onChange: (patch: Partial<WizardState>) => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Plan basics</h2>
        <p className="text-sm text-muted-foreground">
          Give this plan a name, when it starts, and how much time you can give it each day.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="plan-name">Plan name *</Label>
        <Input
          id="plan-name"
          placeholder="e.g. UPSC Prelims — Polity"
          value={state.name}
          onChange={e => onChange({ name: e.target.value })}
          maxLength={120}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="plan-desc">Description (optional)</Label>
        <textarea
          id="plan-desc"
          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          placeholder="What are you trying to learn or revise?"
          value={state.description}
          onChange={e => onChange({ description: e.target.value })}
          maxLength={500}
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="start-date">Start date *</Label>
          <Input
            id="start-date"
            type="date"
            value={state.startDate}
            onChange={e => onChange({ startDate: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="timezone">Timezone</Label>
          <select
            id="timezone"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={state.timezone}
            onChange={e => onChange({ timezone: e.target.value })}
          >
            {TIMEZONES.map(tz => (
              <option key={tz} value={tz}>{tz}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Daily available time *</Label>
        <p className="text-xs text-muted-foreground">
          Total study time you can give to <em>this plan</em> each day.
        </p>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={0}
              max={24}
              className="w-20"
              value={state.dailyHours}
              onChange={e => onChange({ dailyHours: Math.max(0, Math.min(24, +e.target.value || 0)) })}
            />
            <span className="text-sm text-muted-foreground">hours</span>
          </div>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={0}
              max={59}
              step={5}
              className="w-20"
              value={state.dailyMinutes}
              onChange={e => onChange({ dailyMinutes: Math.max(0, Math.min(59, +e.target.value || 0)) })}
            />
            <span className="text-sm text-muted-foreground">minutes</span>
          </div>
          <span className="text-sm font-medium">
            = {state.dailyHours * 60 + state.dailyMinutes} min/day
          </span>
        </div>
      </div>

      <div className="rounded-md bg-muted/50 p-4 text-sm space-y-1">
        <p className="font-medium">Why these inputs matter</p>
        <p className="text-muted-foreground">
          Your daily time is a strict upper limit. Fixed revisions always stay on their exact due dates, while new-topic learning automatically adjusts into remaining capacity.
        </p>
      </div>
    </div>
  );
}