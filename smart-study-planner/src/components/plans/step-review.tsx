'use client';

import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatMinutes } from '@/lib/utils/duration';
import { summarizeForUI } from '@/lib/scheduling/explain';
import type { EngineResult } from '@/lib/scheduling/types';
import { SchedulePreview } from './schedule-preview';

export function StepReview({
  result,
  onSave,
  onBack,
  saving,
  saveError,
}: {
  result: EngineResult;
  onSave: () => void;
  onBack: () => void;
  saving: boolean;
  saveError: string | null;
}) {
  if (!result.ok) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-4 flex gap-3">
          <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-medium">Cannot schedule this plan</p>
            <p className="text-sm text-muted-foreground">{result.reason}</p>
            {result.hint && (
              <p className="text-sm text-muted-foreground">💡 {result.hint}</p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onBack}>Back</Button>
        </div>
      </div>
    );
  }

  const summary = result.summary;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold">Review your schedule</h2>
        <p className="text-sm text-muted-foreground">
          Check that everything looks right. Nothing is saved until you click &quot;Add to My Plans&quot;.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat label="Topics" value={summary.topicCount} />
        <Stat label="Sessions" value={summary.totalSessions} />
        <Stat label="Total time" value={`${summary.totalHours}h`} />
        <Stat label="Days" value={summary.plannedDays} />
        <Stat label="Learning" value={summary.learningSessions} />
        <Stat label="Revisions" value={summary.revisionSessions} />
        <Stat label="Avg / day" value={formatMinutes(summary.avgDailyMinutes)} />
        <Stat label="Max / day" value={formatMinutes(summary.maxDailyMinutes)} />
      </div>

      <div className="rounded-lg border bg-muted/30 p-3 space-y-1 text-sm">
        <div className="font-medium">Plan span</div>
        <div className="text-muted-foreground">
          {summary.startDate} → {summary.expectedEndDate}
        </div>
      </div>

      {result.warnings.length > 0 && (
        <div className="rounded-lg border border-warning/50 bg-warning/10 p-3 space-y-1">
          <div className="flex items-center gap-2 font-medium text-sm">
            <AlertTriangle className="h-4 w-4" />
            Warnings
          </div>
          <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-0.5">
            {result.warnings.map((w, i) => <li key={i}>{w}</li>)}
          </ul>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold">Day-by-day schedule</h3>
          <span className="text-xs text-muted-foreground">{summary.plannedDays} days</span>
        </div>
        <div className="max-h-[420px] overflow-y-auto pr-1">
          <SchedulePreview result={result} />
        </div>
      </div>

      <details className="rounded-lg border p-3 text-sm">
        <summary className="cursor-pointer font-medium">Scheduling assumptions</summary>
        <ul className="mt-2 list-disc pl-5 space-y-1 text-muted-foreground">
          {summarizeForUI(result).map((s, i) => <li key={i}>{s}</li>)}
          {result.assumptions.map((a, i) => <li key={`a${i}`}>{a}</li>)}
        </ul>
      </details>

      {saveError && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-3 text-sm text-destructive">
          {saveError}
        </div>
      )}

      <div className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-between pt-2 border-t">
        <Button variant="outline" onClick={onBack} disabled={saving}>
          Back
        </Button>
        <Button onClick={onSave} disabled={saving}>
          {saving ? 'Saving…' : (
            <>
              <CheckCircle2 className="h-4 w-4 mr-1.5" />
              Add to My Plans
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-lg font-semibold">{value}</div>
    </div>
  );
}