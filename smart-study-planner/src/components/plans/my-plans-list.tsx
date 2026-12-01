'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen, CalendarDays, CheckCircle2, Clock, ListChecks,
  MoreHorizontal, Pause, Play, Plus, Archive, Copy, Trash2,
  FileEdit, RotateCcw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils/cn';
import { formatMinutes } from '@/lib/utils/duration';
import { prettyDate } from '@/lib/utils/date';
import { PLAN_STATUS_LABEL, PLAN_STATUS_STYLE } from '@/lib/utils/status';
import { PlanActionsMenu } from './plan-actions-menu';
import type { Database } from '@/types/database';

type Progress = Database['public']['Views']['plan_progress']['Row'];

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'paused', label: 'Paused' },
  { id: 'completed', label: 'Completed' },
  { id: 'archived', label: 'Archived' },
] as const;

export function MyPlansList({
  plans,
  initialStatus,
}: {
  plans: Progress[];
  initialStatus: string;
}) {
  const [tab, setTab] = useState<string>(
    TABS.some(t => t.id === initialStatus) ? initialStatus : 'all',
  );

  const filtered = useMemo(
    () => (tab === 'all' ? plans : plans.filter(p => p.status === tab)),
    [plans, tab],
  );

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    map.set('all', plans.length);
    for (const p of plans) map.set(p.status, (map.get(p.status) ?? 0) + 1);
    return map;
  }, [plans]);

  if (plans.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader />
        <EmptyState
          icon={BookOpen}
          title="No study plans yet"
          description="Create your first plan and let the scheduler do the heavy lifting."
          action={
            <Link href="/plans/new">
              <Button><Plus className="h-4 w-4 mr-1.5" /> Create plan</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader />

      <div className="flex overflow-x-auto no-scrollbar gap-1 border-b">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'px-3 py-2 text-sm font-medium border-b-2 -mb-px whitespace-nowrap transition-colors',
              tab === t.id
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            )}
          >
            {t.label}
            <span className="ml-1.5 text-xs text-muted-foreground">
              {counts.get(t.id) ?? 0}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={`No ${tab === 'all' ? '' : tab} plans`}
          description="Try a different filter or create a new plan."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map(p => (
            <PlanCard key={p.plan_id} plan={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function PageHeader() {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-semibold">My Plans</h1>
        <p className="text-sm text-muted-foreground">
          Everything you&apos;re learning and revising in one place.
        </p>
      </div>
      <Link href="/plans/new">
        <Button>
          <Plus className="h-4 w-4 mr-1.5" />
          New plan
        </Button>
      </Link>
    </div>
  );
}

function PlanCard({ plan }: { plan: Progress }) {
  const totalTasks = plan.total_tasks ?? 0;
  const completedTasks = plan.completed_tasks ?? 0;
  const pct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const topicsPct =
    plan.total_topics > 0
      ? Math.round((plan.completed_topics / plan.total_topics) * 100)
      : 0;

  return (
    <div className="rounded-lg border bg-card p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Link
            href={`/plans/${plan.plan_id}`}
            className="font-semibold hover:underline line-clamp-2"
          >
            {plan.name}
          </Link>
          <div className="flex items-center gap-2 mt-1">
            <Badge className={PLAN_STATUS_STYLE[plan.status as keyof typeof PLAN_STATUS_STYLE]}>
              {PLAN_STATUS_LABEL[plan.status as keyof typeof PLAN_STATUS_LABEL]}
            </Badge>
          </div>
        </div>
        <PlanActionsMenu plan={plan} />
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <CalendarDays className="h-3.5 w-3.5" />
          {prettyDate(plan.start_date)}
          {plan.expected_end_date && <> → {prettyDate(plan.expected_end_date)}</>}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" />
          {formatMinutes(plan.total_estimated_minutes ?? 0)} total
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
            <span>Topics</span>
            <span>{plan.completed_topics}/{plan.total_topics}</span>
          </div>
          <Progress value={topicsPct} />
        </div>
        <div>
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
            <span>Revisions</span>
            <span>{plan.completed_revisions}/{plan.total_revisions}</span>
          </div>
          <Progress
            value={
              plan.total_revisions > 0
                ? (plan.completed_revisions / plan.total_revisions) * 100
                : 0
            }
          />
        </div>
      </div>

      <div className="flex items-center justify-between pt-1 border-t text-xs">
        <div className="flex items-center gap-2">
          <span className="font-medium text-foreground">{pct}%</span>
          <span className="text-muted-foreground">overall</span>
        </div>
        <div className="flex items-center gap-3 text-muted-foreground">
          {plan.overdue_tasks > 0 && (
            <span className="text-destructive font-medium">
              {plan.overdue_tasks} overdue
            </span>
          )}
          {plan.pending_tasks > 0 && (
            <span>{plan.pending_tasks} pending</span>
          )}
          {plan.pending_tasks === 0 && plan.overdue_tasks === 0 && totalTasks > 0 && (
            <span className="inline-flex items-center gap-1 text-success">
              <CheckCircle2 className="h-3.5 w-3.5" />
              All done
            </span>
          )}
        </div>
      </div>
    </div>
  );
}