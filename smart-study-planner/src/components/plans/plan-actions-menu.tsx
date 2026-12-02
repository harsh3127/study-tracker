'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  MoreHorizontal, Pause, Play, Copy, Trash2, Archive, RotateCcw,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';

// ── Explicit row shapes ────────────────────────────────────────────────────
// Bypasses the `never` inference that happens when Database type isn't
// perfectly in sync. Keeps the component fully typed end-to-end.

type Progress = {
  plan_id: string;
  user_id: string;
  name: string;
  status: string;
  start_date: string;
  expected_end_date: string | null;
  total_topics: number;
  completed_topics: number;
  total_revisions: number;
  completed_revisions: number;
  pending_tasks: number;
  overdue_tasks: number;
  total_tasks: number;
  completed_tasks: number;
  total_estimated_minutes: number;
  completed_minutes: number;
};

type SourcePlan = {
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

export function PlanActionsMenu({ plan }: { plan: Progress }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  async function updateStatus(status: 'active' | 'paused' | 'archived') {
    const supabase = createClient();
    const patch: Record<string, unknown> = {
      status,
      paused_at: status === 'paused' ? new Date().toISOString() : null,
      archived_at: status === 'archived' ? new Date().toISOString() : null,
    };

    // Cast to any only on this update call.
    const { error } = await (supabase as any)
      .from('study_plans')
      .update(patch)
      .eq('id', plan.plan_id);

    if (error) return toast.error(error.message);
    toast.success(`Plan ${status}`);
    setOpen(false);
    startTransition(() => router.refresh());
  }

  async function duplicate() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: source } = await supabase
      .from('study_plans')
      .select('*')
      .eq('id', plan.plan_id)
      .single<SourcePlan>();

    if (!source) {
      toast.error('Could not load plan');
      return;
    }

    // Strip server-managed fields and adjust for the copy.
    const {
      id: _id,
      created_at: _ca,
      updated_at: _ua,
      completed_at: _comp,
      paused_at: _pause,
      archived_at: _arch,
      ...rest
    } = source;

    const payload = {
      ...rest,
      user_id: user.id,
      name: `${source.name} (copy)`,
      status: 'paused' as const,
    };

    // Cast to any only on this insert call.
    const { error } = await (supabase as any)
      .from('study_plans')
      .insert(payload);

    if (error) return toast.error(error.message);
    toast.success('Plan duplicated (paused)');
    setOpen(false);
    startTransition(() => router.refresh());
  }

  async function remove() {
    if (!confirm(`Delete "${plan.name}"? This cannot be undone.`)) return;
    const supabase = createClient();
    const { error } = await (supabase as any)
      .from('study_plans')
      .delete()
      .eq('id', plan.plan_id);
    if (error) return toast.error(error.message);
    toast.success('Plan deleted');
    setOpen(false);
    startTransition(() => router.refresh());
  }

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 shrink-0"
        onClick={() => setOpen(o => !o)}
        aria-label="Plan actions"
        disabled={pending}
      >
        <MoreHorizontal className="h-4 w-4" />
      </Button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-50 min-w-[180px] rounded-md border bg-popover shadow-lg p-1 text-sm">
            {plan.status === 'active' && (
              <MenuBtn icon={Pause} onClick={() => updateStatus('paused')}>Pause</MenuBtn>
            )}
            {plan.status === 'paused' && (
              <MenuBtn icon={Play} onClick={() => updateStatus('active')}>Resume</MenuBtn>
            )}
            {plan.status !== 'archived' && plan.status !== 'completed' && (
              <MenuBtn icon={Archive} onClick={() => updateStatus('archived')}>Archive</MenuBtn>
            )}
            {plan.status === 'archived' && (
              <MenuBtn icon={RotateCcw} onClick={() => updateStatus('active')}>Restore</MenuBtn>
            )}
            <MenuBtn icon={Copy} onClick={duplicate}>Duplicate</MenuBtn>
            <MenuBtn icon={Trash2} onClick={remove} destructive>Delete</MenuBtn>
          </div>
        </>
      )}
    </div>
  );
}

function MenuBtn({
  icon: Icon, children, onClick, destructive,
}: {
  icon: React.ElementType;
  children: React.ReactNode;
  onClick: () => void;
  destructive?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-accent ${
        destructive ? 'text-destructive' : ''
      }`}
    >
      <Icon className="h-4 w-4" />
      {children}
    </button>
  );
}