import { createSupabaseServerClient } from '@/lib/supabase/server';
import { TodayView } from '@/components/today/today-view';



export default async function TodayPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('timezone')
    .eq('id', user.id)
    .single();

  const tz = profile?.timezone ?? 'Asia/Kolkata';
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());

  // Fetch all active-plan sessions that are today OR overdue
  const { data: sessions } = await supabase
    .from('study_sessions')
    .select(`
      id, plan_id, topic_id, kind, revision_index, revision_label,
      scheduled_date, due_at, estimated_minutes, status, completed_at, actual_minutes,
      study_plans!inner(id, name, timezone, status, daily_available_minutes),
      study_plan_topics!inner(id, name)
    `)
    .eq('study_plans.status', 'active')
    .in('status', ['pending', 'overdue', 'completed'])
    .or(`scheduled_date.eq.${today},and(status.neq.completed,scheduled_date.lt.${today})`)
    .order('scheduled_date', { ascending: true })
    .order('kind', { ascending: false })
    .order('revision_index', { ascending: true, nullsFirst: true });

  const { data: planNames } = await supabase
    .from('study_plans')
    .select('id, name, timezone, daily_available_minutes')
    .eq('user_id', user.id)
    .eq('status', 'active');

  return (
    <TodayView
      today={today}
      timezone={tz}
      sessions={(sessions as any) ?? []}
      plans={planNames ?? []}
    />
  );
}