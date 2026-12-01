'use client';

import { useMemo } from 'react';
import { formatMinutes } from '@/lib/utils/duration';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils/cn';
import type { Database } from '@/types/database';

type Plan = Database['public']['Tables']['study_plans']['Row'];
type Topic = Database['public']['Tables']['study_plan_topics']['Row'];
type Session = Database['public']['Tables']['study_sessions']['Row'];

export function AnalyticsTab({
  plan, topics, sessions,
}: {
  plan: Plan;
  topics: Topic[];
  sessions: Session[];
}) {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: plan.timezone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());

  const perTopic = useMemo(() => {
    return topics.map(t => {
      const list = sessions.filter(s => s.topic_id === t.id);
      const done = list.filter(s => s.status === 'completed').length;
      const pct = list.length > 0 ? (done / list.length) * 100 : 0;
      const minutes = list.reduce((a, s) => a + s.estimated_minutes, 0);
      return { topic: t, total: list.length, done, pct, minutes };
    });
  }, [topics, sessions]);

  const dailyLoad = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of sessions) {
      map.set(s.scheduled_date, (map.get(s.scheduled_date) ?? 0) + s.estimated_minutes);
    }
    return [...map.entries()].sort();
  }, [sessions]);

  const completed = sessions.filter(s => s.status === 'completed');
  const overdue = sessions.filter(
    s => s.status === 'pending' && s.scheduled_date < today,
  );
  const revisionRate =
    sessions.filter(s => s.kind === 'revision').length === 0
      ? 0
      : (sessions.filter(s => s.kind === 'revision' && s.status === 'completed').length /
          sessions.filter(s => s.kind === 'revision').length) *
        100;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Mini label="Completed" value={completed.length} total={sessions.length} />
        <Mini label="Overdue" value={overdue.length} danger={overdue.length > 0} />
        <Mini
          label="Revision rate"
          value={`${Math.round(revisionRate)}%`}
        />
        <Mini
          label="Study time"
          value={formatMinutes(completed.reduce((a, s) => a + (s.actual_minutes ?? s.estimated_minutes), 0))}
        />
      </div>

      <div className="rounded-lg border bg-card p-4">
        <h3 className="font-semibold mb-3">Per-topic completion</h3>
        <div className="space-y-2.5">
          {perTopic.map(({ topic, total, done, pct, minutes }) => (
            <div key={topic.id}>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="truncate">{topic.name}</span>
                <span className="text-muted-foreground tabular-nums shrink-0 ml-2">
                  {done}/{total} · {formatMinutes(minutes)}
                </span>
              </div>
              <Progress value={pct} />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border bg-card p-4">
        <h3 className="font-semibold mb-3">Daily workload heatmap</h3>
        <div className="grid grid-cols-7 sm:grid-cols-10 gap-1">
          {dailyLoad.map(([date, minutes]) => {
            const intensity = Math.min(1, minutes / plan.daily_available_minutes);
            return (
              <div
                key={date}
                title={`${date}: ${formatMinutes(minutes)}`}
                className="aspect-square rounded-sm"
                style={{
                  backgroundColor: `hsl(var(--primary) / ${0.15 + intensity * 0.75})`,
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Mini({
  label, value, total, danger,
}: {
  label: string;
  value: string | number;
  total?: number;
  danger?: boolean;
}) {
  return (
    <div className="rounded-lg border bg-card p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={cn('text-xl font-semibold', danger && 'text-destructive')}>
        {value}
        {total !== undefined && (
          <span className="text-sm text-muted-foreground font-normal">/{total}</span>
        )}
      </div>
    </div>
  );
}