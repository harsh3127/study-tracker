'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createClient } from '@/lib/supabase/client';

// ── Explicit row type ──────────────────────────────────────────────────────
// Bypasses Supabase's `never` inference when Database type isn't in sync.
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

export function SettingsTab({ plan }: { plan: Plan }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(plan.name);
  const [description, setDescription] = useState(plan.description ?? '');

  async function save() {
    if (!name.trim()) return toast.error('Name cannot be empty');

    const supabase = createClient();
    // Cast to any only on this write call.
    const { error } = await (supabase as any)
      .from('study_plans')
      .update({ name: name.trim(), description: description.trim() })
      .eq('id', plan.id);

    if (error) return toast.error(error.message);
    toast.success('Saved');
    startTransition(() => router.refresh());
  }

  async function deletePlan() {
    if (!confirm('Delete this plan and all its sessions? Cannot be undone.')) return;

    const supabase = createClient();
    // Cast to any only on this write call.
    const { error } = await (supabase as any)
      .from('study_plans')
      .delete()
      .eq('id', plan.id);

    if (error) return toast.error(error.message);
    toast.success('Deleted');
    router.push('/plans');
    router.refresh();
  }

  return (
    <div className="space-y-5 max-w-xl">
      <div className="space-y-3 rounded-lg border bg-card p-4">
        <h3 className="font-semibold">Basic info</h3>
        <div className="space-y-2">
          <Label>Name</Label>
          <Input
            value={name}
            onChange={e => setName(e.target.value)}
            maxLength={120}
          />
        </div>
        <div className="space-y-2">
          <Label>Description</Label>
          <textarea
            rows={3}
            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={description}
            onChange={e => setDescription(e.target.value)}
            maxLength={500}
          />
        </div>
        <Button onClick={save} disabled={pending}>
          {pending ? 'Saving…' : 'Save changes'}
        </Button>
      </div>

      <div className="space-y-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4">
        <h3 className="font-semibold text-destructive">Danger zone</h3>
        <p className="text-sm text-muted-foreground">
          Deleting removes all topics, sessions, and history permanently.
        </p>
        <Button variant="destructive" onClick={deletePlan}>
          Delete plan
        </Button>
      </div>
    </div>
  );
}