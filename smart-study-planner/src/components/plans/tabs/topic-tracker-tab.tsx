'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Circle, ChevronRight, ChevronDown } from 'lucide-react';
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

export function TopicTrackerTab({
  plan, topics, sessions,
}: {
  plan: Plan;
  topics: Topic[];
  sessions: Session[];
}) {
  const router = useRouter();
  const [openTopic, setOpenTopic] = useState<string | null>(topics[0]?.id ?? null);
  const [pending, startTransition] = useTransition();

  const byTopic = useMemo(() => {
    const map = new Map<string, Session[]>();
    for (const s of sessions) {
      const arr = map.get(s.topic_id) ?? [];
      arr.push(s);
      map.set(s.topic_id, arr);
    }
    // sort within topic: learning first, then revisions by index
    for (const arr of map.values()) {
      arr.sort((a, b) => {
        if (a.kind !== b.kind) return a.kind === 'learning' ? -1 : 1;
        return (a.revision_index ?? -1) - (b.revision_index ?? -1);
      });
    }
    return map;
  }, [sessions]);

  async function toggleComplete(s: Session) {
    const supabase = createClient();
    const isDone = s.status === 'completed';

    // Cast to any only on the write calls.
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
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent/50 text-left transition-colors"
            >
              {open ? <ChevronDown className="h-4 w-4 shrink-0" /> : <ChevronRight className="h-4 w-4 shrink-0" />}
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
              <div className="border-t px-4 py-3 space-y-1.5">
                {list.length === 0 && (
                  <p className="text-sm text-muted-foreground py-2">
                    No sessions scheduled for this topic.
                  </p>
                )}
                {list.map(s => {
                  const eff = effectiveStatus(s.status, s.scheduled_date, plan.timezone);
                  const isDone = s.status === 'completed';
                  return (
                    <div key={s.id} className="flex items-center gap-3 py-1">
                      <button
                        onClick={() => toggleComplete(s)}
                        disabled={pending}
                        className={cn(
                          'shrink-0 h-5 w-5 rounded-full border flex items-center justify-center transition-colors',
                          isDone
                            ? 'bg-success border-success text-white'
                            : eff === 'overdue'
                              ? 'border-destructive text-destructive'
                              : 'border-input hover:border-primary',
                        )}
                        aria-label={isDone ? 'Mark incomplete' : 'Mark complete'}
                      >
                        {isDone ? <Check className="h-3 w-3" /> : <Circle className="h-2 w-2" />}
                      </button>
                      <span
                        className={cn(
                          'text-[10px] uppercase font-semibold tracking-wide px-1.5 py-0.5 rounded shrink-0 w-16 text-center',
                          s.kind === 'learning'
                            ? 'bg-primary/10 text-primary'
                            : 'bg-secondary text-secondary-foreground',
                        )}
                      >
                        {s.revision_label}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className={cn('text-sm', isDone && 'line-through text-muted-foreground')}>
                          {weekdayLong(s.scheduled_date)}, {prettyDate(s.scheduled_date)}
                        </div>
                        {s.due_at && (
                          <div className="text-[11px] text-muted-foreground">
                            Due {new Date(s.due_at).toLocaleString('en-US', {
                              timeZone: plan.timezone,
                              hour: 'numeric', minute: '2-digit',
                            })}
                          </div>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground tabular-nums shrink-0">
                        {formatMinutes(s.estimated_minutes)}
                      </span>
                      <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full shrink-0', SESSION_STATUS_STYLE[eff])}>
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