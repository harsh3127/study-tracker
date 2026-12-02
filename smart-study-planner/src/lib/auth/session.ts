import 'server-only';
import { cache } from 'react';
import { createSupabaseServerClient } from '@/lib/supabase/server';

type ProfileRow = {
  id: string;
  full_name: string | null;
  timezone: string | null;
  theme: string;
};

export type Session = {
  user: {
    id: string;
    email: string;
  } | null;
  profile: ProfileRow | null;
  timezone: string;
};

/**
 * Request-scoped session loader. React's `cache()` deduplicates calls
 * with identical arguments within a single render pass. Even if 10
 * components call `getSession()`, only ONE `auth.getUser()` and ONE
 * `profiles` query will fire.
 */
export const getSession = cache(async (): Promise<Session> => {
  const supabase = await createSupabaseServerClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, profile: null, timezone: 'Asia/Kolkata' };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, timezone, theme')
    .eq('id', user.id)
    .single<ProfileRow>();

  return {
    user: { id: user.id, email: user.email ?? '' },
    profile,
    timezone: profile?.timezone ?? 'Asia/Kolkata',
  };
});

/**
 * Derive "today" in the user's timezone. This is cheap (Intl calls),
 * so it's not cached — but the input (timezone) is, via getSession.
 */
export function todayInTimezone(timezone: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}