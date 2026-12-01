import { createSupabaseServerClient } from '@/lib/supabase/server';
import { DashboardView } from '@/components/dashboard/dashboard-view';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, timezone')
    .eq('id', user.id)
    .single();

  const tz = profile?.timezone ?? 'Asia/Kolkata';
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());

  // Active plans + stats via the view
  const { data: plans } = await supabase
    .from('plan_progress')
    .select('*')
    .eq('status', 'active')
    .order('plan_id', { ascending: false });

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
    .order('revision_index', { ascending: true });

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
    .order('scheduled_date');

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
    .limit(8);

  return (
    <DashboardView
      userName={profile?.full_name ?? user.email ?? 'Student'}
      today={today}
      timezone={tz}
      plans={plans ?? []}
      todayTasks={(todayTasks as any) ?? []}
      upcoming={upcoming ?? []}
      activity={(activity as any) ?? []}
    />
  );
}