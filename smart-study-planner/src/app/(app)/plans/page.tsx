import { getSession } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { MyPlansList } from '@/components/plans/my-plans-list';

export const dynamic = 'force-dynamic';

export default async function MyPlansPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const [{ status }, session] = await Promise.all([searchParams, getSession()]);
  if (!session.user) return null;

  const supabase = await createSupabaseServerClient();

  const { data: plans } = await supabase
    .from('plan_progress')
    .select('*')
    .order('status', { ascending: true })
    .order('plan_id', { ascending: false });

  return <MyPlansList plans={plans ?? []} initialStatus={status ?? 'all'} />;
}