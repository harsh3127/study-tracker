import { getSession } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { ProfileView } from '@/components/profile/profile-view';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const session = await getSession();
  if (!session.user) return null;

  const supabase = await createSupabaseServerClient();

  // Only one query needed — profile is already in session
  const { data: prefs } = await supabase
    .from('user_study_preferences')
    .select('*')
    .eq('user_id', session.user.id)
    .single();

  if (!session.profile || !prefs) return null;

  return (
    <ProfileView
      email={session.user.email}
      profile={session.profile as any}
      preferences={prefs}
    />
  );
}