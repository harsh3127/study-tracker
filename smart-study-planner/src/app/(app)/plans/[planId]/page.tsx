import { notFound } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { PlanDetail } from '@/components/plans/plan-detail';


export default async function PlanDetailPage({
  params,
}: {
  params: Promise<{ planId: string }>;
}) {
  const { planId } = await params;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: plan } = await supabase
    .from('study_plans')
    .select('*')
    .eq('id', planId)
    .maybeSingle();

  if (!plan) notFound();

  const { data: topics } = await supabase
    .from('study_plan_topics')
    .select('*')
    .eq('plan_id', planId)
    .order('position');

  const { data: sessions } = await supabase
    .from('study_sessions')
    .select('*')
    .eq('plan_id', planId)
    .order('scheduled_date')
    .order('kind', { ascending: false }) // learning before revision on same day
    .order('revision_index', { ascending: true, nullsFirst: true });

  return (
    <PlanDetail
      plan={plan}
      topics={topics ?? []}
      sessions={sessions ?? []}
    />
  );
}