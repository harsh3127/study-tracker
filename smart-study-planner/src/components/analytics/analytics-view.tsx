'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BarChart3, CheckCircle2, Clock, AlertTriangle,
  TrendingUp, Flame, Calendar, ArrowRight, Filter,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils/cn';
import { formatMinutes } from '@/lib/utils/duration';
import { prettyDate } from '@/lib/utils/date';
import type { Database } from '@/types/database';

type Plan = Database['public']['Views']['plan_progress']['Row'];
type SessionRow = {
  id: string;
  kind: 'learning' | 'revision';
  status: string;
  scheduled_date: string;
  completed_at: string | null;
  estimated_minutes: number;
  actual_minutes: number | null;
  plan_id: string;
  study_plans: { name: string; status: string };
};

const RANGES = [
  { id: 7, label: '7d' },
  { id: 30, label: '30d' },
  { id: 90, label: '90d' },
  { id: 365, label: '1y' },
] as const;

export function AnalyticsView({
  today, timezone, sessions, plans,
}: {
  today: string;
  timezone: string;
  sessions: SessionRow[];
  plans: Plan[];
}) {
  const [rangeDays, setRangeDays] = useState<number>(30);

  const rangeStart = useMemo(() => {
    const d = new Date(today + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() - (rangeDays - 1));
    return d.toISOString().slice(0, 10);
  }, [today, rangeDays]);

  const inRange = useMemo(
    () => sessions.filter(s => s.scheduled_date >= rangeStart && s.scheduled_date <= today),
    [sessions, rangeStart, today],
  );

  const stats = useMemo(() => computeStats(sessions, inRange, today, plans), [sessions, inRange, today, plans]);

  const heatmap = useMemo(() => buildHeatmap(sessions, today, 91), [sessions, today]);
  const weekly = useMemo(() => buildWeeklyBars(sessions, today, 8), [sessions, today]);
  const perPlan = useMemo(
    () =>
      plans
        .filter(p => (p.total_tasks ?? 0) > 0)
        .map(p => ({
          plan: p,
          pct:
            (p.total_tasks ?? 0) > 0
              ? Math.round(((p.completed_tasks ?? 0) / (p.total_tasks ?? 1)) * 100)
              : 0,
          learningPct:
            (p.total_topics ?? 0) > 0
              ? Math.round(((p.completed_topics ?? 0) / (p.total_topics ?? 1)) * 100)
              : 0,
          revisionPct:
            (p.total_revisions ?? 0) > 0
              ? Math.round(((p.completed_revisions ?? 0) / (p.total_revisions ?? 1)) * 100)
              : 0,
        })),
    [plans],
  );

  if (sessions.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader />
        <EmptyState
          icon={BarChart3}
          title="No study data yet"
          description="Complete tasks in your plans and your analytics will appear here."
          action={<Link href="/plans/new"><Button>Create plan</Button></Link>}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader />

      {/* Range selector */}
      <div className="flex items-center gap-2">
        <Filter className="h-4 w-4 text-muted-foreground" />
        {RANGES.map(r => (
          <button
            key={r.id}
            onClick={() => setRangeDays(r.id)}
            className={cn(
              'px-3 py-1 text-xs rounded-full border transition-colors',
              rangeDays === r.id
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-background hover:bg-accent',
            )}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* Stat grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat
          label="Completion rate"
          value={`${stats.completionPct}%`}
          hint={`${stats.completedCount}/${stats.totalCount} tasks`}
          icon={CheckCircle2}
        />
        <Stat
          label="Study time"
          value={formatMinutes(stats.totalMinutes)}
          hint={`${formatMinutes(stats.avgPerDay)}/day avg`}
          icon={Clock}
        />
        <Stat
          label="Streak"
          value={`${stats.streak}d`}
          hint={stats.streak > 0 ? 'Keep it going' : 'Start today'}
          icon={Flame}
          tone={stats.streak > 0 ? 'success' : 'neutral'}
        />
        <Stat
          label="Overdue"
          value={stats.overdueCount}
          hint={stats.overdueCount === 0 ? 'All caught up' : 'Needs attention'}
          icon={AlertTriangle}
          tone={stats.overdueCount > 0 ? 'danger' : 'neutral'}
        />
      </div>

      {/* Weekly bars */}
      <div className="rounded-lg border bg-card p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Weekly study time</h2>
          <span className="text-xs text-muted-foreground">last 8 weeks</span>
        </div>
        <div className="flex items-end gap-2 h-40">
          {weekly.map(w => {
            const max = Math.max(60, ...weekly.map(x => x.minutes));
            return (
              <div key={w.week} className="flex-1 flex flex-col items-center gap-1.5 group">
                <div className="text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                  {w.minutes > 0 ? formatMinutes(w.minutes) : ''}
                </div>
                <div
                  className={cn(
                    'w-full rounded-t transition-colors',
                    w.minutes > 0 ? 'bg-primary/70 hover:bg-primary' : 'bg-muted',
                  )}
                  style={{
                    height: `${Math.max(4, (w.minutes / max) * 120)}px`,
                  }}
                />
                <span className="text-[10px] text-muted-foreground">{w.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Heatmap */}
        <div className="rounded-lg border bg-card p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Calendar heatmap</h2>
            <span className="text-xs text-muted-foreground">last 13 weeks</span>
          </div>
          <Heatmap data={heatmap} />
        </div>

        {/* Learning vs revisions */}
        <div className="rounded-lg border bg-card p-4">
          <h2 className="font-semibold mb-3">Learning vs revisions</h2>
          <div className="space-y-4">
            <MiniBar
              label="Learning"
              done={stats.learningDone}
              total={stats.learningTotal}
              color="bg-primary"
            />
            <MiniBar
              label="Revisions"
              done={stats.revisionDone}
              total={stats.revisionTotal}
              color="bg-chart-2"
            />
          </div>
          <div className="mt-4 pt-3 border-t text-xs text-muted-foreground space-y-1">
            <div className="flex justify-between">
              <span>Revision completion rate</span>
              <span className="font-medium text-foreground">{stats.revisionRate}%</span>
            </div>
            <div className="flex justify-between">
              <span>Estimated vs actual</span>
              <span className="font-medium text-foreground">
                {formatMinutes(stats.estimatedTotal)} vs {formatMinutes(stats.actualTotal)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Per-plan breakdown */}
      {perPlan.length > 0 && (
        <div className="rounded-lg border bg-card">
          <div className="px-4 py-3 border-b flex items-center justify-between">
            <h2 className="font-semibold">Plan breakdown</h2>
            <Link
              href="/plans"
              className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
            >
              All plans <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ul className="divide-y">
            {perPlan.map(({ plan, pct, learningPct, revisionPct }) => (
              <li key={plan.plan_id} className="px-4 py-3">
                <div className="flex items-center justify-between mb-2">
                  <Link
                    href={`/plans/${plan.plan_id}`}
                    className="text-sm font-medium hover:underline truncate"
                  >
                    {plan.name}
                  </Link>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {pct}%
                  </span>
                </div>
                <Progress value={pct} />
                <div className="grid grid-cols-2 gap-3 mt-2 text-[11px] text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    Learning {learningPct}%
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-chart-2" />
                    Revisions {revisionPct}%
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Topic-wise progress */}
      <TopicProgress sessions={sessions} />
    </div>
  );
}

function PageHeader() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Analytics</h1>
      <p className="text-sm text-muted-foreground">
        Your study patterns, progress, and streaks.
      </p>
    </div>
  );
}

function Stat({
  label, value, hint, icon: Icon, tone = 'neutral',
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ElementType;
  tone?: 'neutral' | 'success' | 'danger';
}) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <div
        className={cn(
          'text-2xl font-semibold mt-1.5',
          tone === 'success' && 'text-success',
          tone === 'danger' && 'text-destructive',
        )}
      >
        {value}
      </div>
      {hint && <div className="text-xs text-muted-foreground mt-0.5">{hint}</div>}
    </div>
  );
}

function MiniBar({
  label, done, total, color,
}: {
  label: string;
  done: number;
  total: number;
  color: string;
}) {
  const pct = total > 0 ? (done / total) * 100 : 0;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span>{label}</span>
        <span className="text-muted-foreground tabular-nums">{done}/{total}</span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div className={cn('h-full', color)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Heatmap({ data }: { data: { date: string; minutes: number }[] }) {
  // build 13 weeks × 7 rows
  const weeks: { date: string; minutes: number }[][] = [];
  for (let i = 0; i < data.length; i += 7) {
    weeks.push(data.slice(i, i + 7));
  }
  const maxMinutes = Math.max(60, ...data.map(d => d.minutes));

  return (
    <div className="space-y-2">
      <div className="flex gap-1">
        {weeks.map((week, i) => (
          <div key={i} className="flex flex-col gap-1">
            {week.map(d => {
              const intensity = Math.min(1, d.minutes / maxMinutes);
              return (
                <div
                  key={d.date}
                  title={`${prettyDate(d.date)}: ${d.minutes > 0 ? formatMinutes(d.minutes) : 'no study'}`}
                  className="w-3 h-3 rounded-sm border border-border/50"
                  style={{
                    backgroundColor:
                      d.minutes === 0
                        ? 'hsl(var(--muted))'
                        : `hsl(var(--primary) / ${0.15 + intensity * 0.75})`,
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
        <span>{data.length} days ago</span>
        <div className="flex items-center gap-1">
          <span>Less</span>
          {[0, 0.3, 0.55, 0.8, 1].map(v => (
            <div
              key={v}
              className="w-2.5 h-2.5 rounded-sm border border-border/50"
              style={{
                backgroundColor:
                  v === 0
                    ? 'hsl(var(--muted))'
                    : `hsl(var(--primary) / ${0.15 + v * 0.75})`,
              }}
            />
          ))}
          <span>More</span>
        </div>
        <span>Today</span>
      </div>
    </div>
  );
}

function TopicProgress({ sessions }: { sessions: SessionRow[] }) {
  // aggregate by plan name (since we don't have topic names in this view)
  const groups = useMemo(() => {
    const map = new Map<string, { done: number; total: number; planId: string }>();
    for (const s of sessions) {
      const key = s.study_plans.name;
      const entry = map.get(key) ?? { done: 0, total: 0, planId: s.plan_id };
      entry.total += 1;
      if (s.status === 'completed') entry.done += 1;
      map.set(key, entry);
    }
    return [...map.entries()].sort((a, b) => b[1].total - a[1].total);
  }, [sessions]);

  if (groups.length === 0) return null;

  return (
    <div className="rounded-lg border bg-card p-4">
      <h2 className="font-semibold mb-3">By plan</h2>
      <div className="space-y-2.5">
        {groups.map(([name, { done, total, planId }]) => {
          const pct = total > 0 ? (done / total) * 100 : 0;
          return (
            <div key={planId}>
              <div className="flex justify-between text-xs mb-1">
                <Link
                  href={`/plans/${planId}`}
                  className="truncate hover:underline"
                >
                  {name}
                </Link>
                <span className="text-muted-foreground tabular-nums shrink-0 ml-2">
                  {done}/{total}
                </span>
              </div>
              <Progress value={pct} className="h-1.5" />
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function computeStats(
  all: SessionRow[],
  ranged: SessionRow[],
  today: string,
  plans: Plan[],
) {
  const completed = ranged.filter(s => s.status === 'completed');
  const totalCount = ranged.length;
  const completedCount = completed.length;
  const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const totalMinutes = completed.reduce(
    (a, s) => a + (s.actual_minutes ?? s.estimated_minutes),
    0,
  );
  const rangeDays = new Set(ranged.map(s => s.scheduled_date)).size || 1;
  const avgPerDay = Math.round(totalMinutes / rangeDays);

  // Learning vs revisions
  const learningTotal = ranged.filter(s => s.kind === 'learning').length;
  const learningDone = ranged.filter(s => s.kind === 'learning' && s.status === 'completed').length;
  const revisionTotal = ranged.filter(s => s.kind === 'revision').length;
  const revisionDone = ranged.filter(s => s.kind === 'revision' && s.status === 'completed').length;
  const revisionRate = revisionTotal > 0 ? Math.round((revisionDone / revisionTotal) * 100) : 0;

  // Overdue
  const overdueCount = all.filter(s => s.status !== 'completed' && s.scheduled_date < today).length;

  // Streak — consecutive days (ending today or yesterday) with ≥1 completion
  const datesWithCompletion = new Set(
    all
      .filter(s => s.status === 'completed' && s.completed_at)
      .map(s => s.completed_at!.slice(0, 10)),
  );
  let streak = 0;
  const cursor = new Date(today + 'T00:00:00Z');
  for (let i = 0; i < 365; i++) {
    const iso = cursor.toISOString().slice(0, 10);
    if (datesWithCompletion.has(iso)) {
      streak++;
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    } else if (i === 0) {
      // allow today to not yet be complete, check yesterday
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    } else {
      break;
    }
  }

  const estimatedTotal = completed.reduce((a, s) => a + s.estimated_minutes, 0);
  const actualTotal = completed.reduce((a, s) => a + (s.actual_minutes ?? s.estimated_minutes), 0);

  return {
    completionPct, totalCount, completedCount,
    totalMinutes, avgPerDay,
    learningTotal, learningDone,
    revisionTotal, revisionDone,
    revisionRate,
    overdueCount,
    streak,
    estimatedTotal, actualTotal,
  };
}

function buildHeatmap(
  sessions: SessionRow[],
  today: string,
  daysBack: number,
): { date: string; minutes: number }[] {
  const byDate = new Map<string, number>();
  for (const s of sessions) {
    if (s.status === 'completed') {
      byDate.set(
        s.scheduled_date,
        (byDate.get(s.scheduled_date) ?? 0) + (s.actual_minutes ?? s.estimated_minutes),
      );
    }
  }

  const end = new Date(today + 'T00:00:00Z');
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - (daysBack - 1));

  const out: { date: string; minutes: number }[] = [];
  const cursor = new Date(start);
  while (cursor <= end) {
    const iso = cursor.toISOString().slice(0, 10);
    out.push({ date: iso, minutes: byDate.get(iso) ?? 0 });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return out;
}

function buildWeeklyBars(sessions: SessionRow[], today: string, weeksBack: number) {
  const end = new Date(today + 'T00:00:00Z');
  const weeks: { week: string; label: string; minutes: number }[] = [];

  for (let w = weeksBack - 1; w >= 0; w--) {
    const weekEnd = new Date(end);
    weekEnd.setUTCDate(weekEnd.getUTCDate() - w * 7);
    const weekStart = new Date(weekEnd);
    weekStart.setUTCDate(weekStart.getUTCDate() - 6);

    const startIso = weekStart.toISOString().slice(0, 10);
    const endIso = weekEnd.toISOString().slice(0, 10);

    let minutes = 0;
    for (const s of sessions) {
      if (
        s.status === 'completed' &&
        s.scheduled_date >= startIso &&
        s.scheduled_date <= endIso
      ) {
        minutes += s.actual_minutes ?? s.estimated_minutes;
      }
    }

    weeks.push({
      week: startIso,
      label: prettyDate(endIso).split(' ').slice(0, 2).join(' '),
      minutes,
    });
  }
  return weeks;
}