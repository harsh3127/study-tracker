import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

function getSafeNextPath(rawNext: string | null): string {
  if (!rawNext) return '/dashboard';
  if (
    !rawNext.startsWith('/') ||
    rawNext.startsWith('//') ||
    rawNext.includes('\\')
  ) {
    return '/dashboard';
  }
  return rawNext;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const safeNext = getSafeNextPath(searchParams.get('next'));
  const isPasswordRecovery = safeNext === '/update-password';

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${origin}${safeNext}`);
    }
  }

  const fallbackPath = isPasswordRecovery
    ? '/reset-password?error=invalid_or_expired_link'
    : '/login?error=auth_failed';

  return NextResponse.redirect(`${origin}${fallbackPath}`);
}