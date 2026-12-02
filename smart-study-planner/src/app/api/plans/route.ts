import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { generateSchedule } from '@/lib/scheduling/engine';

type Incoming = {
  plan: {
    name: string;
    description?: string;
    start_date: string;
    daily_available_minutes: number;
    weekly_off_days: number[];
    study_window_start: string | null;
    study_window_end: string | null;
    timezone: string;
    expected_end_date: string;
    generation_summary: unknown;
    schedule_assumptions: string[];
  };
  topics: Array<{
    temp_id: string;
    name: string;
    position: number;
    priority: 'high' | 'medium' | 'low';
    difficulty: 'easy' | 'medium' | 'hard';
    learning_minutes: number;
    revision_minutes: number;
    notes: string | null;
  }>;
  intervals: Array<{
    label: string;
    kind: 'hours' | 'days';
    offset_minutes: number;
    sort_order: number;
  }>;
  sessions: Array<{
    local_id: string;
    kind: 'learning' | 'revision';
    revision_index: number | null;
    revision_label: string;
    topic_temp_id: string;
    scheduled_date: string;
    due_at: string | null;
    estimated_minutes: number;
    anchor_local_id: string | null;
  }>;
};

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = (await request.json()) as Incoming;

  // ── Server-side re-run of the engine (authoritative) ──────────────────────
  const reRun = generateSchedule({
    startDate: body.plan.start_date,
    timezone: body.plan.timezone,
    dailyAvailableMinutes: body.plan.daily_available_minutes,
    weeklyOffDays: body.plan.weekly_off_days,
    studyWindow:
      body.plan.study_window_start && body.plan.study_window_end
        ? { start: body.plan.study_window_start, end: body.plan.study_window_end }
        : null,
    intervals: body.intervals.map(iv => ({
      kind: iv.kind,
      offsetMinutes: iv.offset_minutes,
    })),
    topics: body.topics.map(t => ({
      id: t.temp_id,
      name: t.name,
      priority: t.priority,
      learningMinutes: t.learning_minutes,
      revisionMinutes: t.revision_minutes,
    })),
  });

  if (!reRun.ok) {
    return NextResponse.json({ error: reRun.reason }, { status: 422 });
  }

  // Sanity: client and server generated the same session count.
  if (reRun.sessions.length !== body.sessions.length) {
    return NextResponse.json(
      { error: 'Schedule mismatch between client and server. Please regenerate.' },
      { status: 409 },
    );
  }

  // ── Call the atomic RPC ───────────────────────────────────────────────────
  // Cast `supabase` to `any` just for this call. This bypasses the missing
  // `create_plan_with_sessions` entry in the Database type without weakening
  // the rest of the codebase. Remove the cast once you regenerate
  // src/types/database.ts with `supabase gen types typescript`.
  const rpcPayload = {
    p_plan: {
      ...body.plan,
      target_end_date: null,
    },
    p_topics: body.topics,
    p_intervals: body.intervals,
    p_sessions: body.sessions,
  };

  const { data, error } = await (supabase as any).rpc(
    'create_plan_with_sessions',
    rpcPayload,
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ planId: data as string });
}