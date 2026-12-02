import { getSession, todayInTimezone } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { DashboardView } from '@/components/dashboard/dashboard-view';

export const dynamic = 'force-dynamic';

type TodayTaskRow = {
  id: string;
  kind: 'learning' | 'revision';
  revision_label: string | null;
  scheduled_date: string;
  estimated_minutes: number;
  status: string;
  plan_id: string;
  topic_id: string;
  study_plans: { name: string; status: string; timezone: string };
  study_plan_topics: { name: string };
};

type UpcomingRow = {
  scheduled_date: string;
  estimated_minutes: number;
  status: string;
  plan_id: string;
};

type ActivityRow = {
  id: number;
  action: string;
  created_at: string;
  session_id: string;
  study_sessions: {
    scheduled_date: string;
    revision_label: string | null;
    topic_id: string;
    kind: string;
    plan_id: string;
    study_plan_topics: { name: string } | null;
    study_plans: { name: string } | null;
  } | null;
};

type PlanProgressRow = {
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

export default async function DashboardPage() {
  const session = await getSession();
  if (!session.user) return null;

  const { timezone: tz, user } = session;
  const today = todayInTimezone(tz);

  const supabase = await createSupabaseServerClient();

  const in7Days = new Date();
  in7Days.setDate(in7Days.getDate() + 7);
  const sevenDaysIso = in7Days.toISOString().slice(0, 10);

  // 🔥 All queries run in parallel — total time = slowest query, not sum.
  const [plansRes, todayTasksRes, upcomingRes, activityRes] = await Promise.all([
    supabase
      .from('plan_progress')
      .select('*')
      .eq('status', 'active')
      .order('plan_id', { ascending: false })
      .returns<PlanProgressRow[]>(),
    supabase
      .from('study_sessions')
      .select(`
        id, kind, revision_label, scheduled_date, estimated_minutes, status,
        plan_id, topic_id,
        study_plans!inner(name, status, timezone),
        study_plan_topics!inner(name)
      `)
      .eq('study_plans.status', 'active')
      .eq('scheduled_date', today)
      .order('kind', { ascending: false })
      .order('revision_index', { ascending: true })
      .returns<TodayTaskRow[]>(),
    supabase
      .from('study_sessions')
      .select('scheduled_date, estimated_minutes, status, plan_id')
      .eq('study_plans.status', 'active')
      .gt('scheduled_date', today)
      .lte('scheduled_date', sevenDaysIso)
      .order('scheduled_date')
      .returns<UpcomingRow[]>(),
    supabase
      .from('study_session_logs')
      .select(`
        id, action, created_at, session_id,
        study_sessions(scheduled_date, revision_label, topic_id, kind, plan_id,
          study_plan_topics(name),
          study_plans(name)
        )
      `)
      .eq('user_id', user.id)
      .in('action', ['completed', 'uncompleted', 'rescheduled'])
      .order('created_at', { ascending: false })
      .limit(8)
      .returns<ActivityRow[]>(),
  ]);

  return (
    <DashboardView
      userName={session.profile?.full_name ?? user.email ?? 'Student'}
      today={today}
      timezone={tz}
      plans={plansRes.data ?? []}
      todayTasks={todayTasksRes.data ?? []}
      upcoming={upcomingRes.data ?? []}
      activity={activityRes.data ?? []}
    />
  );
}