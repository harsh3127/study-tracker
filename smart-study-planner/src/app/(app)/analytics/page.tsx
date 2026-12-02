import { getSession, todayInTimezone } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { AnalyticsView } from '@/components/analytics/analytics-view';

export const dynamic = 'force-dynamic';

export default async function AnalyticsPage() {
  const session = await getSession();
  if (!session.user) return null;

  const { timezone: tz } = session;
  const today = todayInTimezone(tz);

  const supabase = await createSupabaseServerClient();

  // 🔥 Parallel queries
  const [sessionsRes, plansRes] = await Promise.all([
    supabase
      .from('study_sessions')
      .select(`
        id, kind, status, scheduled_date, completed_at,
        estimated_minutes, actual_minutes, plan_id,
        study_plans!inner(name, status)
      `)
      .order('scheduled_date'),
    supabase
      .from('plan_progress')
      .select('*')
      .order('plan_id', { ascending: false }),
  ]);

  return (
    <AnalyticsView
      today={today}
      timezone={tz}
      sessions={(sessionsRes.data as any) ?? []}
      plans={plansRes.data ?? []}
    />
  );
}