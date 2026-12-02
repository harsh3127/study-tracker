'use client';

import { useMemo, useState, useOptimistic, useTransition, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Check, CalendarDays, Clock, Filter,
  ExternalLink, AlertTriangle, CircleCheckBig,
  Smile, Frown,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils/cn';
import { formatMinutes } from '@/lib/utils/duration';
import { prettyDate, weekdayLong } from '@/lib/utils/date';
import { createClient } from '@/lib/supabase/client';

type TaskRow = {
  id: string;
  plan_id: string;
  topic_id: string;
  kind: 'learning' | 'revision';
  revision_index: number | null;
  revision_label: string | null;
  scheduled_date: string;
  due_at: string | null;
  estimated_minutes: number;
  status: 'pending' | 'completed' | 'skipped' | 'overdue';
  completed_at: string | null;
  actual_minutes: number | null;
  study_plans: {
    id: string;
    name: string;
    timezone: string;
    status: string;
    daily_available_minutes: number;
  };
  study_plan_topics: { id: string; name: string };
};

type PlanRow = {
  id: string;
  name: string;
  timezone: string;
  daily_available_minutes: number;
};

type OptimisticAction = { id: string; status: 'completed' | 'pending' };

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'completed', label: 'Completed' },
  { id: 'overdue', label: 'Overdue' },
] as const;

export function TodayView({
  today, timezone, sessions, plans,
}: {
  today: string;
  timezone: string;
  sessions: TaskRow[];
  plans: PlanRow[];
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<string>('all');
  const [planFilter, setPlanFilter] = useState<string>('all');
  const [isPending, startTransition] = useTransition();

  // ⚡ Optimistic state — flips instantly, reverts on error.
  const [optimisticSessions, applyOptimistic] = useOptimistic(
    sessions,
    (current: TaskRow[], action: OptimisticAction) =>
      current.map(s => (s.id === action.id ? { ...s, status: action.status } : s)),
  );

  const isToday = (s: TaskRow) => s.scheduled_date === today;
  const isOverdue = (s: TaskRow) =>
    s.status !== 'completed' && s.scheduled_date < today;

  const todayTasks = useMemo(() => optimisticSessions.filter(isToday), [optimisticSessions, today]);
  const overdueTasks = useMemo(() => optimisticSessions.filter(isOverdue), [optimisticSessions, today]);

  const todaysTotal = todayTasks.reduce((a, s) => a + s.estimated_minutes, 0);
  const todaysCompleted = todayTasks
    .filter(s => s.status === 'completed')
    .reduce((a, s) => a + (s.actual_minutes ?? s.estimated_minutes), 0);
  const todaysCompletedCount = todayTasks.filter(s => s.status === 'completed').length;
  const todaysPendingCount = todayTasks.filter(s => s.status !== 'completed').length;

  function passesFilters(s: TaskRow) {
    if (planFilter !== 'all' && s.plan_id !== planFilter) return false;
    if (filter === 'all') return true;
    if (filter === 'pending') return s.status !== 'completed';
    if (filter === 'completed') return s.status === 'completed';
    if (filter === 'overdue') return isOverdue(s);
    return true;
  }

  // ⚡ Instant UI flip + background sync.
  const toggleComplete = useCallback(
    async (s: TaskRow) => {
      const done = s.status === 'completed';
      const newStatus: 'completed' | 'pending' = done ? 'pending' : 'completed';

      // Fire and forget — no await, UI flips immediately.
      startTransition(async () => {
        applyOptimistic({ id: s.id, status: newStatus });

        const supabase = createClient();
        const { error } = await (supabase as any)
          .from('study_sessions')
          .update({
            status: newStatus,
            completed_at: done ? null : new Date().toISOString(),
          })
          .eq('id', s.id);

        if (error) {
          toast.error(error.message);
          // The next server render will correct the state automatically.
          router.refresh();
          return;
        }

        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await (supabase as any).from('study_session_logs').insert({
            session_id: s.id,
            user_id: user.id,
            action: done ? 'uncompleted' : 'completed',
            before: { status: s.status },
            after: { status: newStatus },
          });
        }

        // Refresh server data in background so other pages stay in sync.
        router.refresh();
      });
    },
    [applyOptimistic, router],
  );

  if (sessions.length === 0) {
    return (
      <div className="space-y-6">
        <Header today={today} />
        <EmptyState
          icon={CircleCheckBig}
          title="Nothing scheduled today"
          description="You're all caught up. Create a new plan to keep learning."
          action={
            <Link href="/plans/new">
              <Button>Create plan</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const filteredToday = todayTasks.filter(passesFilters);
  const filteredOverdue = overdueTasks.filter(passesFilters);

  return (
    <div className="space-y-5">
      <Header today={today} />

      {/* Summary stats — 2 cols on mobile, 4 on desktop */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <Stat label="Total" value={todayTasks.length} hint="tasks today" />
        <Stat label="Done" value={todaysCompletedCount} hint="completed" tone="success" />
        <Stat label="Pending" value={todaysPendingCount} hint="remaining" />
        <Stat label="Time" value={formatMinutes(todaysTotal)} hint={`${formatMinutes(todaysCompleted)} done`} />
      </div>

      {todayTasks.length > 0 && (
        <div className="rounded-lg border bg-card p-3">
          <div className="flex items-center justify-between text-sm mb-1.5">
            <span className="font-medium">Daily progress</span>
            <span className="text-muted-foreground tabular-nums">
              {todaysTotal > 0 ? Math.round((todaysCompleted / todaysTotal) * 100) : 0}%
            </span>
          </div>
          <Progress value={todaysTotal > 0 ? (todaysCompleted / todaysTotal) * 100 : 0} />
        </div>
      )}

      {/* Filters — bigger tap targets on mobile */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
        {FILTERS.map(f => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              'shrink-0 px-3 py-1.5 text-xs rounded-full border transition-colors min-h-[32px]',
              filter === f.id
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-background hover:bg-accent',
            )}
          >
            {f.label}
            {f.id === 'overdue' && overdueTasks.length > 0 && (
              <span className="ml-1.5 text-[10px]">({overdueTasks.length})</span>
            )}
          </button>
        ))}
        {plans.length > 1 && (
          <select
            value={planFilter}
            onChange={e => setPlanFilter(e.target.value)}
            className="shrink-0 h-8 rounded-md border border-input bg-background px-2 text-xs min-h-[32px]"
          >
            <option value="all">All plans</option>
            {plans.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        )}
      </div>

      {/* Overdue section */}
      {filteredOverdue.length > 0 && (
        <Section
          title={
            <span className="inline-flex items-center gap-1.5 text-destructive">
              <AlertTriangle className="h-4 w-4" />
              Overdue ({filteredOverdue.length})
            </span>
          }
        >
          {filteredOverdue.map(s => (
            <TaskRowItem
              key={s.id}
              s={s}
              timezone={timezone}
              overdue
              onToggle={() => toggleComplete(s)}
              disabled={false}
            />
          ))}
        </Section>
      )}

      {/* Today's tasks */}
      <Section
        title={
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4" />
            Today · {weekdayLong(today)}, {prettyDate(today)}
          </span>
        }
      >
        {filteredToday.length === 0 ? (
          <p className="text-sm text-muted-foreground py-3 text-center">
            No tasks match the current filters.
          </p>
        ) : (
          filteredToday.map(s => (
            <TaskRowItem
              key={s.id}
              s={s}
              timezone={timezone}
              onToggle={() => toggleComplete(s)}
              disabled={false}
            />
          ))
        )}
      </Section>
    </div>
  );
}

// ─── Sub-components ─────────────────────────────────────────────────────────

function Header({ today }: { today: string }) {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Today&apos;s Tasks</h1>
      <p className="text-sm text-muted-foreground">
        {weekdayLong(today)}, {prettyDate(today)} — across all active plans.
      </p>
    </div>
  );
}

function Stat({
  label, value, hint, tone,
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: 'success';
}) {
  return (
    <div className="rounded-lg border bg-card p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={cn('text-xl font-semibold', tone === 'success' && 'text-success')}>
        {value}
      </div>
      {hint && <div className="text-[11px] text-muted-foreground">{hint}</div>}
    </div>
  );
}

function Section({ title, children }: { title: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h2 className="text-sm font-semibold">{title}</h2>
      <div className="rounded-lg border bg-card divide-y">{children}</div>
    </div>
  );
}

function TaskRowItem({
  s, timezone, overdue, onToggle, disabled,
}: {
  s: TaskRow;
  timezone: string;
  overdue?: boolean;
  onToggle: () => void;
  disabled?: boolean;
}) {
  const done = s.status === 'completed';

  return (
    <div
      className={cn(
        'flex items-start gap-3 px-3 py-3 sm:items-center sm:py-2.5 transition-colors',
        done && 'bg-success/[0.03]',
      )}
    >
      {/* Checkbox — 24px on mobile, 20px on desktop */}
      <button
        onClick={onToggle}
        disabled={disabled}
        className={cn(
          'shrink-0 mt-0.5 sm:mt-0 h-6 w-6 sm:h-5 sm:w-5 rounded border-2 flex items-center justify-center transition-all active:scale-90',
          done
            ? 'bg-success border-success text-white'
            : overdue
              ? 'border-destructive hover:bg-destructive/10'
              : 'border-input hover:border-primary',
        )}
        aria-label={done ? 'Mark incomplete' : 'Mark complete'}
      >
        {done && <Check className="h-4 w-4 sm:h-3.5 sm:w-3.5" />}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={cn(
              'text-[10px] uppercase font-semibold tracking-wide px-1.5 py-0.5 rounded shrink-0',
              s.kind === 'learning'
                ? 'bg-primary/10 text-primary'
                : 'bg-secondary text-secondary-foreground',
            )}
          >
            {s.kind === 'learning' ? 'Learn' : s.revision_label}
          </span>

          {/* Smile/Frown mood indicator */}
          <span
            className={cn(
              'shrink-0 inline-flex items-center justify-center',
              done ? 'text-success' : 'text-muted-foreground/60',
            )}
            aria-hidden="true"
          >
            {done ? (
              <Smile className="h-4 w-4" />
            ) : (
              <Frown className="h-4 w-4" />
            )}
          </span>

          <span
            className={cn(
              'text-sm font-medium truncate',
              done && 'line-through text-muted-foreground',
            )}
          >
            {s.study_plan_topics.name}
          </span>

          <Link
            href={`/plans/${s.plan_id}`}
            className="text-[11px] text-muted-foreground hover:text-foreground inline-flex items-center gap-0.5 truncate max-w-[100px] sm:max-w-none"
          >
            {s.study_plans.name}
            <ExternalLink className="h-2.5 w-2.5 shrink-0" />
          </Link>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-1 sm:mt-0.5 flex-wrap">
          <Clock className="h-3 w-3 shrink-0" />
          <span>{formatMinutes(s.estimated_minutes)}</span>
          {s.due_at && (
            <>
              <span>·</span>
              <span>
                Due {new Date(s.due_at).toLocaleTimeString('en-US', {
                  timeZone: s.study_plans.timezone,
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              </span>
            </>
          )}
          {overdue && (
            <>
              <span>·</span>
              <span className="text-destructive">
                Was due {prettyDate(s.scheduled_date)}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}