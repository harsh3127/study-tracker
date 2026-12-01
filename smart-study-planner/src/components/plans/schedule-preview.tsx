'use client';

import { format, parseISO } from 'date-fns';
import { Sparkles, CalendarOff } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { formatMinutes } from '@/lib/utils/duration';
import type { EngineSuccess } from '@/lib/scheduling/types';

export function SchedulePreview({ result }: { result: EngineSuccess }) {
  return (
    <div className="space-y-3">
      {result.days.map(day => {
        const load = Math.min(100, (day.totalMinutes / day.capacityMinutes) * 100);
        return (
          <div
            key={day.date}
            className={cn(
              'rounded-lg border p-3 space-y-2.5',
              day.overloaded && 'border-destructive/50 bg-destructive/5',
              day.isOffDay && !day.overloaded && 'bg-muted/25',
            )}
          >
            {/* Header: Date + Capacity */}
            <div className="flex items-baseline justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{day.weekday}</span>
                <span className="text-xs text-muted-foreground">
                  {format(parseISO(day.date), 'd MMM yyyy')}
                </span>
                {day.isOffDay && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-400">
                    <CalendarOff className="h-3 w-3" />
                    Off-Day Revision
                  </span>
                )}
              </div>
              <div className="text-xs text-muted-foreground">
                <span className="font-medium text-foreground">
                  {formatMinutes(day.totalMinutes)}
                </span>
                {' / '}
                {formatMinutes(day.capacityMinutes)}
                <span className="ml-2 text-emerald-600 dark:text-emerald-400 font-medium">
                  ({formatMinutes(day.remainingMinutes)} Remaining Time)
                </span>
              </div>
            </div>

            {/* Workload Breakdown Bar & Pills */}
            <div className="space-y-1.5">
              <div className="h-1.5 rounded-full bg-muted overflow-hidden flex">
                <div
                  className="h-full bg-indigo-600 dark:bg-indigo-500 transition-all"
                  style={{
                    width: `${Math.min(100, (day.revisionMinutes / day.capacityMinutes) * 100)}%`,
                  }}
                  title={`Fixed Revision: ${formatMinutes(day.revisionMinutes)}`}
                />
                <div
                  className="h-full bg-primary transition-all"
                  style={{
                    width: `${Math.min(100, (day.learningMinutes / day.capacityMinutes) * 100)}%`,
                  }}
                  title={`New Learning: ${formatMinutes(day.learningMinutes)}`}
                />
              </div>

              <div className="flex flex-wrap gap-3 text-[11px] text-muted-foreground">
                <span>
                  Fixed Revision:{' '}
                  <strong className="text-foreground font-medium">
                    {formatMinutes(day.revisionMinutes)}
                  </strong>
                </span>
                <span>
                  New Learning:{' '}
                  <strong className="text-foreground font-medium">
                    {formatMinutes(day.learningMinutes)}
                  </strong>
                </span>
                <span>
                  Remaining Time:{' '}
                  <strong className="text-foreground font-medium">
                    {formatMinutes(day.remainingMinutes)}
                  </strong>
                </span>
              </div>
            </div>

            {/* Mandatory Sessions */}
            <ul className="text-sm space-y-1.5 pt-0.5">
              {result.sessions
                .filter(s => s.scheduledDate === day.date)
                .map(s => (
                  <li key={s.localId} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={cn(
                          'text-[10px] uppercase font-semibold tracking-wide px-1.5 py-0.5 rounded shrink-0',
                          s.kind === 'learning'
                            ? 'bg-primary/10 text-primary'
                            : 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
                        )}
                      >
                        {s.kind === 'learning'
                          ? 'New Learning'
                          : `Fixed Revision · ${s.revisionLabel}`}
                      </span>
                      <span className="truncate">{s.topicName}</span>
                      {s.isOffDayRevision && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400 shrink-0">
                          Off-Day Revision
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {formatMinutes(s.estimatedMinutes)}
                    </span>
                  </li>
                ))}
            </ul>

            {/* Separate Optional Recommendation Box */}
            {day.recommendation && (
              <div className="mt-2 rounded-md border border-dashed border-primary/30 bg-primary/5 px-3 py-2 text-xs flex items-start gap-2">
                <Sparkles className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="font-semibold text-primary uppercase tracking-wider text-[10px] block">
                    Optional Recommendation (Not Counted in Daily Limit)
                  </span>
                  <p className="text-muted-foreground">{day.recommendation.message}</p>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}