'use client';

import { useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, CalendarDays, Clock, ListChecks, BarChart3,
  Settings, FileText, TrendingUp, ExternalLink, Download,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';
import { formatMinutes } from '@/lib/utils/duration';
import { prettyDate } from '@/lib/utils/date';
import { PLAN_STATUS_LABEL, PLAN_STATUS_STYLE } from '@/lib/utils/status';
import { OverviewTab } from './tabs/overview-tab';
import { ScheduleTab } from './tabs/schedule-tab';
import { CalendarTab } from './tabs/calendar-tab';
import { TopicTrackerTab } from './tabs/topic-tracker-tab';
import { RevisionHistoryTab } from './tabs/revision-history-tab';
import { AnalyticsTab } from './tabs/analytics-tab';
import { SettingsTab } from './tabs/settings-tab';
import type { Database } from '@/types/database';

type Plan = Database['public']['Tables']['study_plans']['Row'];
type Topic = Database['public']['Tables']['study_plan_topics']['Row'];
type Session = Database['public']['Tables']['study_sessions']['Row'];

const TABS = [
  { id: 'overview', label: 'Overview', icon: TrendingUp },
  { id: 'schedule', label: 'Daily', icon: ListChecks },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'topics', label: 'Topics', icon: Clock },
  { id: 'revisions', label: 'Revisions', icon: FileText },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const;

export function PlanDetail({
  plan, topics, sessions,
}: {
  plan: Plan;
  topics: Topic[];
  sessions: Session[];
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('overview');

  const stats = useMemo(() => computeStats(plan, topics, sessions), [plan, topics, sessions]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="space-y-3">
        <Link
          href="/plans"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All plans
        </Link>

        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold truncate">{plan.name}</h1>
            {plan.description && (
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {plan.description}
              </p>
            )}
            <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground flex-wrap">
              <Badge className={PLAN_STATUS_STYLE[plan.status]}>
                {PLAN_STATUS_LABEL[plan.status]}
              </Badge>
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="h-3.5 w-3.5" />
                {prettyDate(plan.start_date)}
                {plan.expected_end_date && <> → {prettyDate(plan.expected_end_date)}</>}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {formatMinutes(plan.daily_available_minutes)}/day
              </span>
            </div>
          </div>
          <Button variant="outline" size="sm" asChild>
            <a href={`/api/export/plan/${plan.id}`} target="_blank" rel="noreferrer">
              <Download className="h-4 w-4 mr-1.5" />
              PDF
            </a>
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b overflow-x-auto no-scrollbar">
        <div className="flex gap-1 -mb-px">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition-colors',
                tab === id
                  ? 'border-primary text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div>
        {tab === 'overview' && <OverviewTab plan={plan} topics={topics} sessions={sessions} stats={stats} />}
        {tab === 'schedule' && <ScheduleTab plan={plan} sessions={sessions} topics={topics} />}
        {tab === 'calendar' && <CalendarTab plan={plan} sessions={sessions} />}
        {tab === 'topics' && <TopicTrackerTab plan={plan} topics={topics} sessions={sessions} />}
        {tab === 'revisions' && <RevisionHistoryTab plan={plan} topics={topics} sessions={sessions} />}
        {tab === 'analytics' && <AnalyticsTab plan={plan} topics={topics} sessions={sessions} />}
        {tab === 'settings' && <SettingsTab plan={plan} />}
      </div>
    </div>
  );
}

// ── Stats aggregation (single pass) ────────────────────────────────────────

function computeStats(plan: Plan, topics: Topic[], sessions: Session[]) {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: plan.timezone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());

  let learningTotal = 0, learningDone = 0;
  let revisionTotal = 0, revisionDone = 0;
  let overdue = 0, pending = 0;
  let minutesDone = 0, minutesPlanned = 0;
  let nextUpcoming: Session | null = null;

  for (const s of sessions) {
    const isDone = s.status === 'completed';
    const isOverdue = s.status === 'overdue' || (!isDone && s.status === 'pending' && s.scheduled_date < today);
    minutesPlanned += s.estimated_minutes;
    if (isDone) minutesDone += s.actual_minutes ?? s.estimated_minutes;

    if (s.kind === 'learning') {
      learningTotal++;
      if (isDone) learningDone++;
    } else {
      revisionTotal++;
      if (isDone) revisionDone++;
    }
    if (isOverdue) overdue++;
    else if (!isDone && s.status === 'pending') pending++;

    if (!isDone && s.scheduled_date >= today) {
      if (!nextUpcoming || s.scheduled_date < nextUpcoming.scheduled_date) {
        nextUpcoming = s;
      }
    }
  }

  const totalTopics = topics.length;
  const completedTopics = topics.filter(t =>
    sessions.some(s => s.topic_id === t.id && s.kind === 'learning' && s.status === 'completed'),
  ).length;

  return {
    today,
    learningTotal, learningDone,
    revisionTotal, revisionDone,
    overdue, pending,
    minutesDone, minutesPlanned,
    totalTopics, completedTopics,
    nextUpcoming,
  };
}