import { createSupabaseServerClient } from '@/lib/supabase/server';

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: plans } = await supabase
    .from('study_plans')
    .select('id, name, status, expected_end_date')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="text-muted-foreground">
        {plans?.length ? `You have ${plans.length} plan(s).` : 'No plans yet — create your first one.'}
      </p>
      <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
        {JSON.stringify(plans, null, 2)}
      </pre>
    </div>
  );
}