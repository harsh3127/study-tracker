import { createSupabaseServerClient } from '@/lib/supabase/server';
import { AnalyticsView } from '@/components/analytics/analytics-view';

export const dynamic = 'force-dynamic';

type ProfileRow = { timezone: string | null };

export default async function AnalyticsPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('timezone')
    .eq('id', user.id)
    .single<ProfileRow>();

  const tz = profile?.timezone ?? 'Asia/Kolkata';
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());

  // All-time sessions for the heatmap + streak computation
  const { data: sessions } = await supabase
    .from('study_sessions')
    .select(`
      id, kind, status, scheduled_date, completed_at,
      estimated_minutes, actual_minutes, plan_id,
      study_plans!inner(name, status)
    `)
    .order('scheduled_date');

  // Plans summary
  const { data: plans } = await supabase
    .from('plan_progress')
    .select('*')
    .order('plan_id', { ascending: false });

  return (
    <AnalyticsView
      today={today}
      timezone={tz}
      sessions={(sessions as any) ?? []}
      plans={plans ?? []}
    />
  );
}