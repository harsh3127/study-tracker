'use client';

import { useMemo } from 'react';
import { CalendarClock, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { formatMinutes } from '@/lib/utils/duration';
import { prettyDate } from '@/lib/utils/date';
import { Progress } from '@/components/ui/progress';
import type { Database } from '@/types/database';

type Plan = Database['public']['Tables']['study_plans']['Row'];
type Topic = Database['public']['Tables']['study_plan_topics']['Row'];
type Session = Database['public']['Tables']['study_sessions']['Row'];

export function OverviewTab({
  plan,
  topics,
  sessions,
  stats,
}: {
  plan: Plan;
  topics: Topic[];
  sessions: Session[];
  stats: any;
}) {
  const weekly = useMemo(() => weeklyBreakdown(sessions), [sessions]);
  const maxMinutes = Math.max(60, ...weekly.map(w => w.minutes));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          label="Overall"
          value={`${
            stats.learningTotal + stats.revisionTotal === 0
              ? 0
              : Math.round(
                  ((stats.learningDone + stats.revisionDone) /
                    (stats.learningTotal + stats.revisionTotal)) *
                    100,
                )
          }%`}
          hint="task completion"
          icon={CheckCircle2}
        />
        <StatCard
          label="Topics"
          value={`${stats.completedTopics}/${stats.totalTopics}`}
          hint="learned"
          icon={CalendarClock}
        />
        <StatCard
          label="Study time"
          value={formatMinutes(stats.minutesDone)}
          hint={`of ${formatMinutes(stats.minutesPlanned)}`}
          icon={Clock}
        />
        <StatCard
          label="Attention"
          value={`${stats.overdue}`}
          hint="overdue tasks"
          icon={AlertTriangle}
          tone={stats.overdue > 0 ? 'danger' : 'neutral'}
        />
      </div>

      <div className="rounded-lg border bg-card p-4">
        <div className="flex items-baseline justify-between mb-2">
          <h3 className="font-semibold">Learning vs Revisions</h3>
          <span className="text-xs text-muted-foreground">
            {formatMinutes(plan.daily_available_minutes)}/day capacity
          </span>
        </div>
        <div className="space-y-3">
          <BarRow
            label="Learning"
            done={stats.learningDone}
            total={stats.learningTotal}
          />
          <BarRow
            label="Revisions"
            done={stats.revisionDone}
            total={stats.revisionTotal}
          />
        </div>
      </div>

      {stats.nextUpcoming && (
        <div className="rounded-lg border bg-card p-4">
          <h3 className="font-semibold mb-2">Next up</h3>
          <div className="flex items-center justify-between text-sm">
            <div>
              <div className="font-medium">
                {stats.nextUpcoming.kind === 'learning'
                  ? 'Learn'
                  : stats.nextUpcoming.revision_label}{' '}
                —{' '}
                {topics.find(t => t.id === stats.nextUpcoming.topic_id)?.name ??
                  'Topic'}
              </div>
              <div className="text-muted-foreground text-xs mt-0.5">
                {prettyDate(stats.nextUpcoming.scheduled_date)} ·{' '}
                {formatMinutes(stats.nextUpcoming.estimated_minutes)}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-lg border bg-card p-4">
        <h3 className="font-semibold mb-3">Weekly workload</h3>
        <div className="space-y-2">
          {weekly.map(w => (
            <div key={w.week} className="flex items-center gap-3 text-xs">
              <span className="w-24 shrink-0 text-muted-foreground">{w.label}</span>
              <div className="flex-1 h-4 rounded bg-muted overflow-hidden">
                <div
                  className="h-full bg-primary"
                  style={{ width: `${(w.minutes / maxMinutes) * 100}%` }}
                />
              </div>
              <span className="w-16 text-right text-muted-foreground tabular-nums">
                {formatMinutes(w.minutes)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {plan.generation_summary && (
        <details className="rounded-lg border bg-card p-4 text-sm">
          <summary className="cursor-pointer font-semibold">
            Scheduling assumptions
          </summary>
          <ul className="mt-2 list-disc pl-5 text-muted-foreground space-y-1">
            {(plan.schedule_assumptions as string[] | null)?.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'neutral',
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ElementType;
  tone?: 'neutral' | 'danger';
}) {
  return (
    <div className="rounded-lg border bg-card p-3">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <div
        className={`text-xl font-semibold mt-1 ${
          tone === 'danger' ? 'text-destructive' : ''
        }`}
      >
        {value}
      </div>
      {hint && <div className="text-[11px] text-muted-foreground">{hint}</div>}
    </div>
  );
}

function BarRow({
  label,
  done,
  total,
}: {
  label: string;
  done: number;
  total: number;
}) {
  const pct = total > 0 ? (done / total) * 100 : 0;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span>{label}</span>
        <span className="text-muted-foreground">
          {done}/{total}
        </span>
      </div>
      <Progress value={pct} />
    </div>
  );
}

function weeklyBreakdown(sessions: Session[]) {
  const byWeek = new Map<string, number>();
  for (const s of sessions) {
    const d = new Date(s.scheduled_date + 'T00:00:00Z');
    const monday = new Date(d);
    const dow = (d.getUTCDay() + 6) % 7; // Mon=0
    monday.setUTCDate(d.getUTCDate() - dow);
    const key = monday.toISOString().slice(0, 10);
    byWeek.set(key, (byWeek.get(key) ?? 0) + s.estimated_minutes);
  }
  return [...byWeek.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(0, 12)
    .map(([week, minutes]) => ({
      week,
      minutes,
      label: `Week of ${prettyDate(week)}`,
    }));
}