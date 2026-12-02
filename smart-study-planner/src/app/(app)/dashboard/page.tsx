import { createSupabaseServerClient } from '@/lib/supabase/server';
import { DashboardView } from '@/components/dashboard/dashboard-view';

export const dynamic = 'force-dynamic';

// Explicit row shapes — prevents Supabase inference from collapsing to `never`
// when the Database type is incomplete or out of sync.
type ProfileRow = { full_name: string | null; timezone: string | null };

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
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, timezone')
    .eq('id', user.id)
    .single<ProfileRow>();

  const tz = profile?.timezone ?? 'Asia/Kolkata';
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());

  // Active plans + stats via the view
  const { data: plans } = await supabase
    .from('plan_progress')
    .select('*')
    .eq('status', 'active')
    .order('plan_id', { ascending: false })
    .returns<PlanProgressRow[]>();

  // Today's tasks across all active plans
  const { data: todayTasks } = await supabase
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
    .returns<TodayTaskRow[]>();

  // Upcoming 7 days (excluding today) for the mini calendar strip
  const in7Days = new Date();
  in7Days.setDate(in7Days.getDate() + 7);
  const sevenDaysIso = in7Days.toISOString().slice(0, 10);

  const { data: upcoming } = await supabase
    .from('study_sessions')
    .select('scheduled_date, estimated_minutes, status, plan_id')
    .eq('study_plans.status', 'active')
    .gt('scheduled_date', today)
    .lte('scheduled_date', sevenDaysIso)
    .order('scheduled_date')
    .returns<UpcomingRow[]>();

  // Recent activity from logs
  const { data: activity } = await supabase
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
    .returns<ActivityRow[]>();

  return (
    <DashboardView
      userName={profile?.full_name ?? user.email ?? 'Student'}
      today={today}
      timezone={tz}
      plans={plans ?? []}
      todayTasks={todayTasks ?? []}
      upcoming={upcoming ?? []}
      activity={activity ?? []}
    />
  );
}