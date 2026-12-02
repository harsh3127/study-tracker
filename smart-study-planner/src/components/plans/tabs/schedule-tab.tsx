'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Check, ChevronDown, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils/cn';
import { formatMinutes } from '@/lib/utils/duration';
import { prettyDate, weekdayLong } from '@/lib/utils/date';
import { SESSION_STATUS_STYLE, effectiveStatus } from '@/lib/utils/status';
import { Progress } from '@/components/ui/progress';
import { createClient } from '@/lib/supabase/client';

// ── Explicit row shapes ────────────────────────────────────────────────────
// Prevents Supabase inference from collapsing writes to `never`.
type Plan = {
  id: string;
  name: string;
  description: string | null;
  start_date: string;
  target_end_date: string | null;
  expected_end_date: string | null;
  daily_available_minutes: number;
  weekly_off_days: number[];
  study_window_start: string | null;
  study_window_end: string | null;
  timezone: string;
  status: string;
  paused_at: string | null;
  completed_at: string | null;
  archived_at: string | null;
  generation_summary: unknown;
  schedule_assumptions: unknown;
  created_at: string;
  updated_at: string;
};

type Topic = {
  id: string;
  plan_id: string;
  user_id: string;
  name: string;
  position: number;
  priority: string;
  difficulty: string;
  learning_minutes: number;
  revision_minutes: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

type Session = {
  id: string;
  plan_id: string;
  topic_id: string;
  user_id: string;
  kind: 'learning' | 'revision';
  revision_index: number | null;
  revision_label: string | null;
  scheduled_date: string;
  scheduled_start: string | null;
  due_at: string | null;
  estimated_minutes: number;
  status: 'pending' | 'completed' | 'skipped' | 'overdue';
  completed_at: string | null;
  actual_minutes: number | null;
  anchor_session_id: string | null;
  original_scheduled_date: string | null;
  reschedule_reason: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export function ScheduleTab({
  plan, sessions, topics,
}: {
  plan: Plan;
  sessions: Session[];
  topics: Topic[];
}) {
  const router = useRouter();
  const [openDates, setOpenDates] = useState<Set<string>>(() => {
    const t = new Intl.DateTimeFormat('en-CA', {
      timeZone: plan.timezone, year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(new Date());
    return new Set([t]);
  });
  const [pending, startTransition] = useTransition();

  const grouped = useMemo(() => {
    const map = new Map<string, Session[]>();
    for (const s of sessions) {
      const arr = map.get(s.scheduled_date) ?? [];
      arr.push(s);
      map.set(s.scheduled_date, arr);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [sessions]);

  const topicName = (id: string) => topics.find(t => t.id === id)?.name ?? 'Topic';

  function toggleDate(date: string) {
    const next = new Set(openDates);
    next.has(date) ? next.delete(date) : next.add(date);
    setOpenDates(next);
  }

  async function toggleComplete(s: Session) {
    const supabase = createClient();
    const isDone = s.status === 'completed';

    // Cast to any only on the write calls to bypass `never` inference.
    const { error } = await (supabase as any)
      .from('study_sessions')
      .update({
        status: isDone ? 'pending' : 'completed',
        completed_at: isDone ? null : new Date().toISOString(),
      })
      .eq('id', s.id);

    if (error) return toast.error(error.message);

    await (supabase as any).from('study_session_logs').insert({
      session_id: s.id,
      user_id: s.user_id,
      action: isDone ? 'uncompleted' : 'completed',
      before: { status: s.status },
      after: { status: isDone ? 'pending' : 'completed' },
    });

    toast.success(isDone ? 'Marked pending' : 'Marked complete');
    startTransition(() => router.refresh());
  }

  return (
    <div className="space-y-2">
      {grouped.map(([date, list]) => {
        const total = list.reduce((a, s) => a + s.estimated_minutes, 0);
        const overloaded = total > plan.daily_available_minutes;
        const isToday =
          date ===
          new Intl.DateTimeFormat('en-CA', {
            timeZone: plan.timezone, year: 'numeric', month: '2-digit', day: '2-digit',
          }).format(new Date());
        const open = openDates.has(date);

        return (
          <div
            key={date}
            className={cn(
              'rounded-lg border bg-card overflow-hidden',
              isToday && 'ring-2 ring-primary/30',
              overloaded && 'border-destructive/40',
            )}
          >
            <button
              onClick={() => toggleDate(date)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent/50 transition-colors text-left"
            >
              {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="font-medium">{weekdayLong(date)}</span>
                  <span className="text-sm text-muted-foreground">{prettyDate(date)}</span>
                  {isToday && (
                    <span className="text-[10px] bg-primary text-primary-foreground px-1.5 py-0.5 rounded-full">
                      Today
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className={cn('text-sm font-medium', overloaded && 'text-destructive')}>
                  {formatMinutes(total)}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {list.length} task{list.length === 1 ? '' : 's'}
                </div>
              </div>
            </button>

            {open && (
              <div className="border-t px-4 py-3 space-y-2">
                <Progress
                  value={Math.min(100, (total / plan.daily_available_minutes) * 100)}
                  barClassName={overloaded ? 'bg-destructive' : undefined}
                />
                <ul className="space-y-1.5 mt-3">
                  {list.map(s => {
                    const eff = effectiveStatus(s.status, s.scheduled_date, plan.timezone);
                    const done = s.status === 'completed';
                    return (
                      <li key={s.id} className="flex items-center gap-3 group">
                        <button
                          onClick={() => toggleComplete(s)}
                          disabled={pending}
                          className={cn(
                            'shrink-0 h-5 w-5 rounded border flex items-center justify-center transition-colors',
                            done
                              ? 'bg-success border-success text-white'
                              : 'border-input hover:border-primary',
                          )}
                          aria-label={done ? 'Mark incomplete' : 'Mark complete'}
                        >
                          {done && <Check className="h-3.5 w-3.5" />}
                        </button>
                        <span
                          className={cn(
                            'text-[10px] uppercase font-semibold tracking-wide px-1.5 py-0.5 rounded shrink-0',
                            s.kind === 'learning'
                              ? 'bg-primary/10 text-primary'
                              : 'bg-secondary text-secondary-foreground',
                          )}
                        >
                          {s.revision_label}
                        </span>
                        <span className={cn('flex-1 text-sm truncate', done && 'line-through text-muted-foreground')}>
                          {topicName(s.topic_id)}
                        </span>
                        <span
                          className={cn(
                            'text-[10px] px-1.5 py-0.5 rounded-full',
                            SESSION_STATUS_STYLE[eff],
                          )}
                        >
                          {formatMinutes(s.estimated_minutes)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}