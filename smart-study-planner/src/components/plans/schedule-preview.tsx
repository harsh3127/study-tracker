'use client';

import { format, parseISO } from 'date-fns';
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
              'rounded-lg border p-3 space-y-2',
              day.overloaded && 'border-destructive/50 bg-destructive/5',
            )}
          >
            <div className="flex items-baseline justify-between gap-2 flex-wrap">
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-medium">{day.weekday}</span>
                <span className="text-xs text-muted-foreground">
                  {format(parseISO(day.date), 'd MMM yyyy')}
                </span>
              </div>
              <div className="text-xs text-muted-foreground">
                <span className="font-medium text-foreground">{formatMinutes(day.totalMinutes)}</span>
                {' / '}
                {formatMinutes(day.capacityMinutes)}
                {day.overloaded && (
                  <span className="ml-2 text-destructive font-medium">overloaded</span>
                )}
              </div>
            </div>

            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className={cn(
                  'h-full transition-all',
                  day.overloaded ? 'bg-destructive' : 'bg-primary',
                )}
                style={{ width: `${load}%` }}
              />
            </div>

            <ul className="text-sm space-y-1">
              {result.sessions
                .filter(s => s.scheduledDate === day.date)
                .map(s => (
                  <li key={s.localId} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={cn(
                          'text-[10px] uppercase font-semibold tracking-wide px-1.5 py-0.5 rounded',
                          s.kind === 'learning'
                            ? 'bg-primary/10 text-primary'
                            : 'bg-secondary text-secondary-foreground',
                        )}
                      >
                        {s.revisionLabel}
                      </span>
                      <span className="truncate">{s.topicName}</span>
                      {s.pushed && (
                        <span className="text-[10px] text-warning-foreground bg-warning/20 px-1 rounded">
                          +{s.daysPushed}d
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {formatMinutes(s.estimatedMinutes)}
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}