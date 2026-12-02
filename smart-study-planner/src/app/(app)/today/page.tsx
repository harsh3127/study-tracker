import { createSupabaseServerClient } from '@/lib/supabase/server';
import { TodayView } from '@/components/today/today-view';

export const dynamic = 'force-dynamic';

// ── Explicit row shapes ─────────────────────────────────────────────────────
// Supabase's automatic inference collapses to `never` when the Database type
// isn't perfectly in sync. These types bypass that inference and give us
// proper end-to-end typing.

type ProfileRow = { timezone: string | null };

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
  study_plan_topics: {
    id: string;
    name: string;
  };
};

type PlanRow = {
  id: string;
  name: string;
  timezone: string;
  daily_available_minutes: number;
};

export default async function TodayPage() {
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
    .order('revision_index', { ascending: true, nullsFirst: true })
    .returns<SessionRow[]>();

  const { data: planNames } = await supabase
    .from('study_plans')
    .select('id, name, timezone, daily_available_minutes')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .returns<PlanRow[]>();

  return (
    <TodayView
      today={today}
      timezone={tz}
      sessions={sessions ?? []}
      plans={planNames ?? []}
    />
  );
}