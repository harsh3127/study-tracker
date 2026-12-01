import { createSupabaseServerClient } from '@/lib/supabase/server';
import { MyPlansList } from '@/components/plans/my-plans-list';



export default async function MyPlansPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: plans } = await supabase
    .from('plan_progress')
    .select('*')
    .order('status', { ascending: true })
    .order('plan_id', { ascending: false });

  return <MyPlansList plans={plans ?? []} initialStatus={status ?? 'all'} />;
}