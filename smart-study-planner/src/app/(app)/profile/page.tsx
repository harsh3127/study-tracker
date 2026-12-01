import { createSupabaseServerClient } from '@/lib/supabase/server';
import { ProfileView } from '@/components/profile/profile-view';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: profile }, { data: prefs }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('user_study_preferences').select('*').eq('user_id', user.id).single(),
  ]);

  return (
    <ProfileView
      email={user.email ?? ''}
      profile={profile!}
      preferences={prefs!}
    />
  );
}