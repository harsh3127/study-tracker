'use client';

import { useMemo } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { formatMinutes } from '@/lib/utils/duration';
import { prettyDate } from '@/lib/utils/date';
import { EmptyState } from '@/components/ui/empty-state';
import type { Database } from '@/types/database';

type Plan = Database['public']['Tables']['study_plans']['Row'];
type Topic = Database['public']['Tables']['study_plan_topics']['Row'];
type Session = Database['public']['Tables']['study_sessions']['Row'];

export function RevisionHistoryTab({
  plan, topics, sessions,
}: {
  plan: Plan;
  topics: Topic[];
  sessions: Session[];
}) {
  const completed = useMemo(
    () =>
      sessions
        .filter(s => s.kind === 'revision' && s.status === 'completed')
        .sort((a, b) => (b.completed_at ?? '').localeCompare(a.completed_at ?? '')),
    [sessions],
  );

  const pending = useMemo(
    () =>
      sessions
        .filter(s => s.kind === 'revision' && s.status !== 'completed')
        .sort((a, b) => a.scheduled_date.localeCompare(b.scheduled_date))
        .slice(0, 20),
    [sessions],
  );

  const topicName = (id: string) => topics.find(t => t.id === id)?.name ?? 'Topic';

  if (completed.length === 0 && pending.length === 0) {
    return (
      <EmptyState
        icon={Circle}
        title="No revisions yet"
        description="As you complete revisions, they'll show up here."
      />
    );
  }

  return (
    <div className="space-y-5">
      {pending.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">Upcoming revisions</h3>
          <div className="space-y-1.5">
            {pending.map(s => (
              <div key={s.id} className="rounded-md border bg-card p-2.5 flex items-center gap-3 text-sm">
                <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="font-mono text-[11px] text-muted-foreground w-6 shrink-0">
                  {s.revision_label}
                </span>
                <span className="flex-1 truncate">{topicName(s.topic_id)}</span>
                <span className="text-xs text-muted-foreground shrink-0">
                  {prettyDate(s.scheduled_date)}
                </span>
                <span className="text-xs text-muted-foreground tabular-nums shrink-0 w-14 text-right">
                  {formatMinutes(s.estimated_minutes)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {completed.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">Completed ({completed.length})</h3>
          <div className="space-y-1.5">
            {completed.map(s => (
              <div key={s.id} className="rounded-md border bg-card p-2.5 flex items-center gap-3 text-sm">
                <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                <span className="font-mono text-[11px] text-muted-foreground w-6 shrink-0">
                  {s.revision_label}
                </span>
                <span className="flex-1 truncate">{topicName(s.topic_id)}</span>
                <span className="text-xs text-muted-foreground shrink-0">
                  {s.completed_at && new Date(s.completed_at).toLocaleDateString('en-US', {
                    timeZone: plan.timezone,
                    day: 'numeric', month: 'short',
                  })}
                </span>
                <span className="text-xs text-muted-foreground tabular-nums shrink-0 w-14 text-right">
                  {formatMinutes(s.actual_minutes ?? s.estimated_minutes)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}