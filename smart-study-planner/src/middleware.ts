import { type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Run middleware ONLY on routes that need auth session refresh.
     * Public + static routes are excluded so they never touch Supabase
     * during build/prerender.
     */
    '/((?!_next/static|_next/image|favicon.ico|login|signup|reset-password|auth/callback|$|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};