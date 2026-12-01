'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createClient } from '@/lib/supabase/client';
import type { Database } from '@/types/database';

type Plan = Database['public']['Tables']['study_plans']['Row'];

export function SettingsTab({ plan }: { plan: Plan }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(plan.name);
  const [description, setDescription] = useState(plan.description ?? '');

  async function save() {
    const supabase = createClient();
    const { error } = await supabase
      .from('study_plans')
      .update({ name, description })
      .eq('id', plan.id);
    if (error) return toast.error(error.message);
    toast.success('Saved');
    startTransition(() => router.refresh());
  }

  async function deletePlan() {
    if (!confirm('Delete this plan and all its sessions? Cannot be undone.')) return;
    const supabase = createClient();
    const { error } = await supabase.from('study_plans').delete().eq('id', plan.id);
    if (error) return toast.error(error.message);
    toast.success('Deleted');
    router.push('/plans');
  }

  return (
    <div className="space-y-5 max-w-xl">
      <div className="space-y-3 rounded-lg border bg-card p-4">
        <h3 className="font-semibold">Basic info</h3>
        <div className="space-y-2">
          <Label>Name</Label>
          <Input value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Description</Label>
          <textarea
            rows={3}
            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={description}
            onChange={e => setDescription(e.target.value)}
          />
        </div>
        <Button onClick={save} disabled={pending}>Save changes</Button>
      </div>

      <div className="space-y-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4">
        <h3 className="font-semibold text-destructive">Danger zone</h3>
        <p className="text-sm text-muted-foreground">
          Deleting removes all topics, sessions, and history permanently.
        </p>
        <Button variant="destructive" onClick={deletePlan}>Delete plan</Button>
      </div>
    </div>
  );
}