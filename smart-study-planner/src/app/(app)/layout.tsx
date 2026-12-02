import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { AppShell } from '@/components/layout/app-shell';

export const dynamic = 'force-dynamic';

type ProfileRow = { full_name: string | null; timezone: string | null };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login?redirectTo=' + encodeURIComponent('/dashboard'));

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, timezone')
    .eq('id', user.id)
    .single<ProfileRow>();

  return (
    <AppShell userEmail={user.email ?? ''} userName={profile?.full_name ?? ''}>
      {children}
    </AppShell>
  );
}