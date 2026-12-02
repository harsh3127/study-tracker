'use client';

import { useMemo, useState, useOptimistic, useTransition, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Check, Circle, ChevronRight, ChevronDown,
  Smile, Frown,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils/cn';
import { formatMinutes } from '@/lib/utils/duration';
import { prettyDate, weekdayLong } from '@/lib/utils/date';
import { SESSION_STATUS_STYLE, effectiveStatus } from '@/lib/utils/status';
import { Progress } from '@/components/ui/progress';
import { createClient } from '@/lib/supabase/client';

// ── Explicit row shapes ────────────────────────────────────────────────────
type Plan = {
  id: string;
  user_id: string;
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
  priority: 'high' | 'medium' | 'low' | string;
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

type OptimisticAction = { id: string; status: 'completed' | 'pending' };

export function TopicTrackerTab({
  plan, topics, sessions,
}: {
  plan: Plan;
  topics: Topic[];
  sessions: Session[];
}) {
  const router = useRouter();
  const [openTopic, setOpenTopic] = useState<string | null>(topics[0]?.id ?? null);
  const [isPending, startTransition] = useTransition();

  // ⚡ Optimistic state — flips instantly.
  const [optimisticSessions, applyOptimistic] = useOptimistic(
    sessions,
    (current: Session[], action: OptimisticAction) =>
      current.map(s => (s.id === action.id ? { ...s, status: action.status } : s)),
  );

  const byTopic = useMemo(() => {
    const map = new Map<string, Session[]>();
    for (const s of optimisticSessions) {
      const arr = map.get(s.topic_id) ?? [];
      arr.push(s);
      map.set(s.topic_id, arr);
    }
    for (const arr of map.values()) {
      arr.sort((a, b) => {
        if (a.kind !== b.kind) return a.kind === 'learning' ? -1 : 1;
        return (a.revision_index ?? -1) - (b.revision_index ?? -1);
      });
    }
    return map;
  }, [optimisticSessions]);

  // ⚡ Instant flip + background sync.
  const toggleComplete = useCallback(
    (s: Session) => {
      const done = s.status === 'completed';
      const newStatus: 'completed' | 'pending' = done ? 'pending' : 'completed';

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
          router.refresh();
          return;
        }

        await (supabase as any).from('study_session_logs').insert({
          session_id: s.id,
          user_id: s.user_id,
          action: done ? 'uncompleted' : 'completed',
          before: { status: s.status },
          after: { status: newStatus },
        });

        router.refresh();
      });
    },
    [applyOptimistic, router],
  );

  return (
    <div className="space-y-2">
      {topics.map(t => {
        const list = byTopic.get(t.id) ?? [];
        const total = list.length;
        const done = list.filter(s => s.status === 'completed').length;
        const pct = total > 0 ? (done / total) * 100 : 0;
        const open = openTopic === t.id;

        return (
          <div key={t.id} className="rounded-lg border bg-card overflow-hidden">
            <button
              onClick={() => setOpenTopic(open ? null : t.id)}
              className="w-full flex items-center gap-3 px-3 sm:px-4 py-3 hover:bg-accent/50 text-left transition-colors"
            >
              {open ? (
                <ChevronDown className="h-4 w-4 shrink-0" />
              ) : (
                <ChevronRight className="h-4 w-4 shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium truncate">{t.name}</span>
                  <span
                    className={cn(
                      'text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded',
                      t.priority === 'high' && 'bg-destructive/10 text-destructive',
                      t.priority === 'medium' && 'bg-warning/10 text-warning-foreground',
                      t.priority === 'low' && 'bg-muted text-muted-foreground',
                    )}
                  >
                    {t.priority}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-3">
                  <Progress value={pct} className="flex-1 h-1.5" />
                  <span className="text-xs text-muted-foreground shrink-0 tabular-nums">
                    {done}/{total}
                  </span>
                </div>
              </div>
            </button>

            {open && (
              <div className="border-t px-3 sm:px-4 py-3 space-y-1.5">
                {list.length === 0 && (
                  <p className="text-sm text-muted-foreground py-2">
                    No sessions scheduled for this topic.
                  </p>
                )}

                {list.map(s => {
                  const eff = effectiveStatus(s.status, s.scheduled_date, plan.timezone);
                  const isDone = s.status === 'completed';

                  return (
                    <div
                      key={s.id}
                      className={cn(
                        'flex items-start gap-2.5 sm:gap-3 py-1.5 sm:py-1 transition-colors rounded-md',
                        isDone && 'bg-success/[0.03]',
                      )}
                    >
                      {/* Checkbox — 24px mobile, 20px desktop */}
                      <button
                        onClick={() => toggleComplete(s)}
                        disabled={isPending}
                        className={cn(
                          'shrink-0 mt-0.5 sm:mt-0 h-6 w-6 sm:h-5 sm:w-5 rounded-full border-2 flex items-center justify-center transition-all active:scale-90',
                          isDone
                            ? 'bg-success border-success text-white'
                            : eff === 'overdue'
                              ? 'border-destructive text-destructive'
                              : 'border-input hover:border-primary',
                        )}
                        aria-label={isDone ? 'Mark incomplete' : 'Mark complete'}
                      >
                        {isDone ? (
                          <Check className="h-4 w-4 sm:h-3 sm:w-3" />
                        ) : (
                          <Circle className="h-2 w-2" />
                        )}
                      </button>

                      {/* Label */}
                      <span
                        className={cn(
                          'text-[10px] uppercase font-semibold tracking-wide px-1.5 py-0.5 rounded shrink-0 w-14 sm:w-16 text-center mt-0.5',
                          s.kind === 'learning'
                            ? 'bg-primary/10 text-primary'
                            : 'bg-secondary text-secondary-foreground',
                        )}
                      >
                        {s.revision_label}
                      </span>

                      {/* Mood icon */}
                      <span
                        className={cn(
                          'shrink-0 inline-flex items-center justify-center mt-0.5',
                          isDone ? 'text-success' : 'text-muted-foreground/60',
                        )}
                        aria-hidden="true"
                      >
                        {isDone ? (
                          <Smile className="h-4 w-4" />
                        ) : (
                          <Frown className="h-4 w-4" />
                        )}
                      </span>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div
                          className={cn(
                            'text-sm truncate',
                            isDone && 'line-through text-muted-foreground',
                          )}
                        >
                          {weekdayLong(s.scheduled_date)},{' '}
                          {prettyDate(s.scheduled_date)}
                        </div>
                        {s.due_at && (
                          <div className="text-[11px] text-muted-foreground">
                            Due{' '}
                            {new Date(s.due_at).toLocaleString('en-US', {
                              timeZone: plan.timezone,
                              hour: 'numeric',
                              minute: '2-digit',
                            })}
                          </div>
                        )}
                      </div>

                      {/* Duration — hide on small mobile to save space */}
                      <span className="hidden sm:inline text-xs text-muted-foreground tabular-nums shrink-0">
                        {formatMinutes(s.estimated_minutes)}
                      </span>

                      {/* Status pill — compact on mobile */}
                      <span
                        className={cn(
                          'text-[10px] px-1.5 py-0.5 rounded-full shrink-0',
                          SESSION_STATUS_STYLE[eff],
                        )}
                      >
                        {eff}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}