import { getSession, todayInTimezone } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { TodayView } from '@/components/today/today-view';

export const dynamic = 'force-dynamic';

type SessionRow = {
  id: string;
  plan_id: string;
  topic_id: string;
  kind: 'learning' | 'revision';
  revision_index: number | null;
  revision_label: string | null;
  scheduled_date: string;
  due_at: string | null;
  estimated_minutes: number;
  status: 'pending' | 'completed' | 'skipped' | 'overdue';
  completed_at: string | null;
  actual_minutes: number | null;
  study_plans: {
    id: string;
    name: string;
    timezone: string;
    status: string;
    daily_available_minutes: number;
  };
  study_plan_topics: { id: string; name: string };
};

type PlanRow = {
  id: string;
  name: string;
  timezone: string;
  daily_available_minutes: number;
};

export default async function TodayPage() {
  const session = await getSession();
  if (!session.user) return null;

  const { timezone: tz, user } = session;
  const today = todayInTimezone(tz);

  const supabase = await createSupabaseServerClient();

  // 🔥 Parallel queries
  const [sessionsRes, planNamesRes] = await Promise.all([
    supabase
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
      .order('revision_index', { ascending: true, nullsFirst: true })
      .returns<SessionRow[]>(),
    supabase
      .from('study_plans')
      .select('id, name, timezone, daily_available_minutes')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .returns<PlanRow[]>(),
  ]);

  return (
    <TodayView
      today={today}
      timezone={tz}
      sessions={sessionsRes.data ?? []}
      plans={planNamesRes.data ?? []}
    />
  );
}