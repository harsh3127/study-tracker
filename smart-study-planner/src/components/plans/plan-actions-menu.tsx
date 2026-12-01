'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  MoreHorizontal, Pause, Play, Copy, Trash2, Archive, RotateCcw,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import type { Database } from '@/types/database';

type Progress = Database['public']['Views']['plan_progress']['Row'];

export function PlanActionsMenu({ plan }: { plan: Progress }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  async function updateStatus(status: 'active' | 'paused' | 'archived') {
    const supabase = createClient();
    const { error } = await supabase
      .from('study_plans')
      .update({
        status,
        paused_at: status === 'paused' ? new Date().toISOString() : null,
        archived_at: status === 'archived' ? new Date().toISOString() : null,
      })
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
      .single();
    if (!source) return;

    const { error } = await supabase.from('study_plans').insert({
      ...source,
      id: undefined,
      name: `${source.name} (copy)`,
      status: 'paused',
      created_at: undefined,
      updated_at: undefined,
    });
    if (error) return toast.error(error.message);
    toast.success('Plan duplicated (paused)');
    setOpen(false);
    startTransition(() => router.refresh());
  }

  async function remove() {
    if (!confirm(`Delete "${plan.name}"? This cannot be undone.`)) return;
    const supabase = createClient();
    const { error } = await supabase.from('study_plans').delete().eq('id', plan.plan_id);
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