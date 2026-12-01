import { z } from 'zod';

// ISO weekday numbers: 1=Mon .. 7=Sun
export const WEEKDAYS = [
  { iso: 1, short: 'Mon', long: 'Monday' },
  { iso: 2, short: 'Tue', long: 'Tuesday' },
  { iso: 3, short: 'Wed', long: 'Wednesday' },
  { iso: 4, short: 'Thu', long: 'Thursday' },
  { iso: 5, short: 'Fri', long: 'Friday' },
  { iso: 6, short: 'Sat', long: 'Saturday' },
  { iso: 7, short: 'Sun', long: 'Sunday' },
] as const;

export type WizardTopic = {
  tempId: string;
  name: string;
  priority: 'high' | 'medium' | 'low';
  difficulty: 'easy' | 'medium' | 'hard';
  learningMinutes: number;
  revisionMinutes: number;
};

export type WizardInterval = {
  tempId: string;
  kind: 'hours' | 'days';
  offsetMinutes: number;
};

export type WizardState = {
  // Step 1 — Basics
  name: string;
  description: string;
  startDate: string;                 // 'YYYY-MM-DD'
  dailyHours: number;
  dailyMinutes: number;
  timezone: string;

  // Step 2 — Topics
  topics: WizardTopic[];

  // Step 3 — Revisions & preferences
  intervals: WizardInterval[];
  weeklyOffDays: number[];
  studyWindowStart: string | null;   // 'HH:mm' or null
  studyWindowEnd: string | null;

  // Extra
  anchorHour: number;                // hour used for 1h revision anchoring
};

export function initialState(timezone = 'Asia/Kolkata'): WizardState {
  const today = new Date().toISOString().slice(0, 10);
  return {
    name: '',
    description: '',
    startDate: today,
    dailyHours: 2,
    dailyMinutes: 0,
    timezone,
    topics: [
      {
        tempId: crypto.randomUUID(),
        name: '',
        priority: 'medium',
        difficulty: 'medium',
        learningMinutes: 60,
        revisionMinutes: 20,
      },
    ],
    intervals: [
      { tempId: crypto.randomUUID(), kind: 'days', offsetMinutes: 1440 },
      { tempId: crypto.randomUUID(), kind: 'days', offsetMinutes: 4320 },
      { tempId: crypto.randomUUID(), kind: 'days', offsetMinutes: 10080 },
    ],
    weeklyOffDays: [],
    studyWindowStart: null,
    studyWindowEnd: null,
    anchorHour: 9,
  };
}

// ── Validation per step ─────────────────────────────────────────────────────

export function validateBasics(s: WizardState): string | null {
  if (!s.name.trim()) return 'Give your plan a name.';
  if (s.name.length > 120) return 'Plan name is too long (max 120 characters).';
  if (!s.startDate) return 'Pick a start date.';
  const total = s.dailyHours * 60 + s.dailyMinutes;
  if (total < 15) return 'Daily available time must be at least 15 minutes.';
  if (total > 24 * 60) return 'Daily available time cannot exceed 24 hours.';
  return null;
}

export function validateTopics(s: WizardState): string | null {
  const valid = s.topics.filter(t => t.name.trim().length > 0);
  if (valid.length === 0) return 'Add at least one topic.';
  if (valid.some(t => t.name.length > 200)) return 'A topic name is too long.';
  if (valid.some(t => t.learningMinutes < 5)) return 'Learning time must be ≥ 5 min per topic.';
  if (valid.some(t => t.revisionMinutes < 5)) return 'Revision time must be ≥ 5 min per topic.';
  const daily = s.dailyHours * 60 + s.dailyMinutes;
  if (valid.some(t => t.learningMinutes > daily)) {
    return 'A topic needs more time to learn than your daily total.';
  }
  if (valid.some(t => t.revisionMinutes > daily)) {
    return 'A revision takes more time than your daily total.';
  }
  return null;
}

export function validateRevisions(s: WizardState): string | null {
  if (s.intervals.length === 0) return 'Select at least one revision interval.';
  if (s.intervals.some(iv => iv.offsetMinutes <= 0)) return 'Interval offsets must be positive.';
  if (s.weeklyOffDays.length >= 7) return 'You cannot mark all 7 days as off.';
  if (
    (s.studyWindowStart && !s.studyWindowEnd) ||
    (!s.studyWindowStart && s.studyWindowEnd)
  ) {
    return 'Set both start and end for the study window, or leave both empty.';
  }
  if (s.studyWindowStart && s.studyWindowEnd && s.studyWindowStart >= s.studyWindowEnd) {
    return 'Study window start must be before end.';
  }
  return null;
}

// ── API payload (matches create_plan_with_sessions RPC) ─────────────────────

export const savePlanPayload = z.object({
  name: z.string().min(1).max(120),
  description: z.string().optional().default(''),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dailyAvailableMinutes: z.number().int().min(15).max(1440),
  timezone: z.string().min(1),
  weeklyOffDays: z.array(z.number().int().min(1).max(7)),
  studyWindowStart: z.string().nullable(),
  studyWindowEnd: z.string().nullable(),
  intervals: z.array(
    z.object({
      kind: z.enum(['hours', 'days']),
      offsetMinutes: z.number().int().positive(),
    }),
  ),
  topics: z.array(
    z.object({
      name: z.string().min(1).max(200),
      priority: z.enum(['high', 'medium', 'low']),
      difficulty: z.enum(['easy', 'medium', 'hard']),
      learningMinutes: z.number().int().min(5),
      revisionMinutes: z.number().int().min(5),
    }),
  ),
});

export type SavePlanPayload = z.infer<typeof savePlanPayload>;