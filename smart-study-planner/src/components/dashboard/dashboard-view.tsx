'use client';

import Link from 'next/link';
import {
  BookOpen, CalendarDays, CheckCircle2, Clock,
  Plus, AlertTriangle, TrendingUp, ListChecks, ArrowRight,
  Check, CircleCheckBig,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils/cn';
import { formatMinutes } from '@/lib/utils/duration';
import { prettyDate, prettyShort, weekdayLong } from '@/lib/utils/date';
import { PLAN_STATUS_STYLE, PLAN_STATUS_LABEL } from '@/lib/utils/status';
import type { Database } from '@/types/database';

type Plan = Database['public']['Views']['plan_progress']['Row'];
type TodayTask = {
  id: string;
  kind: 'learning' | 'revision';
  revision_label: string | null;
  scheduled_date: string;
  estimated_minutes: number;
  status: string;
  plan_id: string;
  topic_id: string;
  study_plans: { name: string; status: string; timezone: string };
  study_plan_topics: { name: string };
};
type Upcoming = {
  scheduled_date: string;
  estimated_minutes: number;
  status: string;
  plan_id: string;
};
type Activity = {
  id: number;
  action: string;
  created_at: string;
  session_id: string;
  study_sessions: {
    scheduled_date: string;
    revision_label: string | null;
    kind: string;
    plan_id: string;
    study_plan_topics: { name: string } | null;
    study_plans: { name: string } | null;
  } | null;
};

export function DashboardView({
  userName, today, timezone, plans, todayTasks, upcoming, activity,
}: {
  userName: string;
  today: string;
  timezone: string;
  plans: Plan[];
  todayTasks: TodayTask[];
  upcoming: Upcoming[];
  activity: Activity[];
}) {
  const greeting = getGreeting(timezone);

  const totalToday = todayTasks.length;
  const doneToday = todayTasks.filter(t => t.status === 'completed').length;
  const minutesToday = todayTasks.reduce((a, t) => a + t.estimated_minutes, 0);
  const minutesDone = todayTasks
    .filter(t => t.status === 'completed')
    .reduce((a, t) => a + t.estimated_minutes, 0);
  const overduePlans = plans.filter(p => (p.overdue_tasks ?? 0) > 0).length;

  if (plans.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">
            {greeting}, {userName.split(' ')[0]}
          </h1>
          <p className="text-sm text-muted-foreground">
            {weekdayLong(today)}, {prettyDate(today)}
          </p>
        </div>

        <EmptyState
          icon={BookOpen}
          title="Let's create your first plan"
          description="Add your topics, choose revision intervals, and the scheduler does the rest."
          action={
            <Link href="/plans/new">
              <Button><Plus className="h-4 w-4 mr-1.5" /> Create plan</Button>
            </Link>
          }
        />

        <FeatureIntro />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">
            {greeting}, {userName.split(' ')[0]}
          </h1>
          <p className="text-sm text-muted-foreground">
            {weekdayLong(today)}, {prettyDate(today)} · {plans.length} active plan
            {plans.length === 1 ? '' : 's'}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/today">
            <Button variant="outline">
              <ListChecks className="h-4 w-4 mr-1.5" />
              Today&apos;s tasks
            </Button>
          </Link>
          <Link href="/plans/new">
            <Button>
              <Plus className="h-4 w-4 mr-1.5" />
              New plan
            </Button>
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat
          label="Today's tasks"
          value={`${doneToday}/${totalToday}`}
          hint={`${formatMinutes(minutesDone)} of ${formatMinutes(minutesToday)}`}
          icon={CheckCircle2}
          tone={totalToday > 0 && doneToday === totalToday ? 'success' : 'neutral'}
        />
        <Stat
          label="Active plans"
          value={plans.length}
          hint={`${plans.reduce((a, p) => a + (p.total_topics ?? 0), 0)} topics`}
          icon={BookOpen}
        />
        <Stat
          label="Overdue"
          value={overduePlans}
          hint={overduePlans === 0 ? 'All caught up' : 'Needs attention'}
          icon={AlertTriangle}
          tone={overduePlans > 0 ? 'danger' : 'neutral'}
        />
        <Stat
          label="This week"
          value={formatMinutes(upcoming.reduce((a, s) => a + s.estimated_minutes, 0))}
          hint={`${upcoming.length} upcoming task${upcoming.length === 1 ? '' : 's'}`}
          icon={Clock}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Left column — today + upcoming */}
        <div className="lg:col-span-2 space-y-5">
          <TodayCard tasks={todayTasks} doneCount={doneToday} totalCount={totalToday} />

          <UpcomingStrip upcoming={upcoming} />
        </div>

        {/* Right column — plans + activity */}
        <div className="space-y-5">
          <ActivePlansCard plans={plans} />
          <ActivityCard items={activity} timezone={timezone} />
        </div>
      </div>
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

function TodayCard({
  tasks, doneCount, totalCount,
}: {
  tasks: TodayTask[];
  doneCount: number;
  totalCount: number;
}) {
  const pct = totalCount > 0 ? (doneCount / totalCount) * 100 : 0;

  return (
    <div className="rounded-lg border bg-card">
      <div className="px-4 py-3 border-b flex items-center justify-between">
        <h2 className="font-semibold">Today&apos;s tasks</h2>
        <Link
          href="/today"
          className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
        >
          All tasks <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {totalCount === 0 ? (
        <div className="py-10 flex flex-col items-center text-center px-4">
          <CircleCheckBig className="h-8 w-8 text-success mb-2" />
          <p className="font-medium">Nothing due today</p>
          <p className="text-sm text-muted-foreground">Enjoy the breathing room.</p>
        </div>
      ) : (
        <>
          <div className="px-4 py-2 border-b">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>{doneCount} of {totalCount} completed</span>
              <span>{Math.round(pct)}%</span>
            </div>
            <Progress value={pct} />
          </div>
          <ul className="divide-y">
            {tasks.slice(0, 6).map(t => {
              const done = t.status === 'completed';
              return (
                <li key={t.id} className="flex items-center gap-3 px-4 py-2.5">
                  <span
                    className={cn(
                      'shrink-0 h-4 w-4 rounded border flex items-center justify-center',
                      done
                        ? 'bg-success border-success text-white'
                        : 'border-input',
                    )}
                  >
                    {done && <Check className="h-2.5 w-2.5" />}
                  </span>
                  <span
                    className={cn(
                      'text-[10px] uppercase font-semibold tracking-wide px-1.5 py-0.5 rounded shrink-0',
                      t.kind === 'learning'
                        ? 'bg-primary/10 text-primary'
                        : 'bg-secondary text-secondary-foreground',
                    )}
                  >
                    {t.kind === 'learning' ? 'Learn' : t.revision_label}
                  </span>
                  <span className={cn('flex-1 text-sm truncate', done && 'line-through text-muted-foreground')}>
                    {t.study_plan_topics.name}
                  </span>
                  <Link
                    href={`/plans/${t.plan_id}`}
                    className="text-xs text-muted-foreground hover:text-foreground truncate max-w-[100px]"
                  >
                    {t.study_plans.name}
                  </Link>
                  <span className="text-xs text-muted-foreground tabular-nums shrink-0">
                    {formatMinutes(t.estimated_minutes)}
                  </span>
                </li>
              );
            })}
          </ul>
          {tasks.length > 6 && (
            <div className="px-4 py-2 border-t text-center">
              <Link href="/today" className="text-sm text-primary hover:underline">
                +{tasks.length - 6} more
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function UpcomingStrip({ upcoming }: { upcoming: Upcoming[] }) {
  const byDate = new Map<string, number>();
  for (const u of upcoming) {
    byDate.set(u.scheduled_date, (byDate.get(u.scheduled_date) ?? 0) + u.estimated_minutes);
  }
  const max = Math.max(60, ...byDate.values());
  const days = [...byDate.entries()].sort((a, b) => a[0].localeCompare(b[0]));

  if (days.length === 0) return null;

  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold">Next 7 days</h2>
        <span className="text-xs text-muted-foreground">workload</span>
      </div>
      <div className="flex items-end gap-2 h-24">
        {days.map(([date, minutes]) => (
          <div key={date} className="flex-1 flex flex-col items-center gap-1.5">
            <div
              className="w-full rounded-t bg-primary/80 hover:bg-primary transition-colors"
              style={{ height: `${(minutes / max) * 72}px`, minHeight: '4px' }}
              title={`${prettyDate(date)}: ${formatMinutes(minutes)}`}
            />
            <span className="text-[10px] text-muted-foreground">
              {prettyShort(date).split(' ')[0]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ActivePlansCard({ plans }: { plans: Plan[] }) {
  return (
    <div className="rounded-lg border bg-card">
      <div className="px-4 py-3 border-b flex items-center justify-between">
        <h2 className="font-semibold">Active plans</h2>
        <Link
          href="/plans"
          className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
        >
          All <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <ul className="divide-y">
        {plans.slice(0, 4).map(p => {
          const pct =
            (p.total_tasks ?? 0) > 0
              ? Math.round(((p.completed_tasks ?? 0) / (p.total_tasks ?? 1)) * 100)
              : 0;
          return (
            <li key={p.plan_id}>
              <Link
                href={`/plans/${p.plan_id}`}
                className="block px-4 py-2.5 hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-sm font-medium truncate">{p.name}</span>
                  <span className="text-xs text-muted-foreground tabular-nums shrink-0">
                    {pct}%
                  </span>
                </div>
                <Progress value={pct} className="h-1.5" />
                <div className="flex items-center justify-between text-[11px] text-muted-foreground mt-1.5">
                  <span>{p.completed_topics}/{p.total_topics} topics</span>
                  {(p.overdue_tasks ?? 0) > 0 && (
                    <span className="text-destructive">{p.overdue_tasks} overdue</span>
                  )}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ActivityCard({ items, timezone }: { items: Activity[]; timezone: string }) {
  if (items.length === 0) return null;

  return (
    <div className="rounded-lg border bg-card">
      <div className="px-4 py-3 border-b">
        <h2 className="font-semibold">Recent activity</h2>
      </div>
      <ul className="divide-y">
        {items.map(a => {
          const s = a.study_sessions;
          if (!s) return null;
          const verb =
            a.action === 'completed' ? 'Completed' :
            a.action === 'uncompleted' ? 'Reopened' :
            a.action === 'rescheduled' ? 'Rescheduled' : a.action;
          return (
            <li key={a.id} className="px-4 py-2 text-xs">
              <div className="flex items-start gap-2">
                <span
                  className={cn(
                    'mt-0.5 h-1.5 w-1.5 rounded-full shrink-0',
                    a.action === 'completed' ? 'bg-success' :
                    a.action === 'uncompleted' ? 'bg-warning' :
                    'bg-primary',
                  )}
                />
                <div className="flex-1 min-w-0">
                  <div className="text-foreground">
                    <span className="font-medium">{verb}</span>{' '}
                    <span className="text-muted-foreground">{s.revision_label ?? s.kind}</span>{' '}
                    — {s.study_plan_topics?.name ?? 'Topic'}
                  </div>
                  <div className="text-muted-foreground mt-0.5">
                    {relativeTime(a.created_at)}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function FeatureIntro() {
  const features = [
    { icon: CalendarDays, title: 'Smart scheduling', desc: 'Learning + spaced revisions auto-planned around your available time.' },
    { icon: CheckCircle2, title: 'One dashboard', desc: 'All your plans\' tasks in a single Today view.' },
    { icon: TrendingUp, title: 'Track progress', desc: 'See streaks, completion rates, and per-topic timelines.' },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {features.map(({ icon: Icon, title, desc }) => (
        <div key={title} className="rounded-lg border bg-card p-4">
          <Icon className="h-5 w-5 text-primary mb-2" />
          <h3 className="font-medium text-sm">{title}</h3>
          <p className="text-xs text-muted-foreground mt-1">{desc}</p>
        </div>
      ))}
    </div>
  );
}

function getGreeting(timezone: string): string {
  const hour = Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone: timezone, hour: 'numeric', hour12: false,
    }).format(new Date()),
  );
  if (hour < 5) return 'Good night';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 21) return 'Good evening';
  return 'Good night';
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return prettyDate(iso.slice(0, 10));
}