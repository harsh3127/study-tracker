import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ planId: string }> },
) {
  const { planId } = await params;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new NextResponse('Unauthorized', { status: 401 });

  // TODO: render with @react-pdf/renderer in Phase 6.
  return new NextResponse(`PDF export for plan ${planId} coming soon`, {
    headers: { 'Content-Type': 'text/plain' },
  });
}