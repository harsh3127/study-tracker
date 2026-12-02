import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Lightweight session refresher.
 *
 * IMPORTANT: We do NOT call supabase.auth.getUser() here. That does a
 * network round-trip to Supabase on every request. The layout's
 * getSession() already does it once per request, and the SDK handles
 * token refresh automatically via cookie updates.
 *
 * We only need to ensure the cookie is written back so it doesn't expire.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // getSession() is a LOCAL operation (reads cookie, validates JWT signature)
  // — no network call. It refreshes the access token if needed, which
  // triggers the setAll callback above → cookie gets updated in the response.
  // This is what keeps users logged in without a round-trip to Supabase.
  await supabase.auth.getSession();

  return response;
}