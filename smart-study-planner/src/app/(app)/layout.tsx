import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/session';
import { AppShell } from '@/components/layout/app-shell';

export const dynamic = 'force-dynamic';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  if (!session.user) {
    redirect('/login?redirectTo=' + encodeURIComponent('/dashboard'));
  }

  return (
    <AppShell
      userEmail={session.user.email}
      userName={session.profile?.full_name ?? ''}
    >
      {children}
    </AppShell>
  );
}