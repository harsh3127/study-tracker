// ─── Inputs ─────────────────────────────────────────────────────────────────

export type Priority = 'high' | 'medium' | 'low';
export type Difficulty = 'easy' | 'medium' | 'hard';

export type IntervalKind = 'hours' | 'days';

export type IntervalSpec = {
  /** Display label: 'R0', 'R1', ... Set automatically if omitted. */
  label?: string;
  kind: IntervalKind;
  /** 60 = 1h, 1440 = 24h, 4320 = 3d, 10080 = 7d, etc. */
  offsetMinutes: number;
};

export type EngineTopicInput = {
  /** Caller-provided stable id (temp or real). */
  id: string;
  name: string;
  priority: Priority;
  /** First-time learning duration for this topic. */
  learningMinutes: number;
  /** Duration of EACH revision session for this topic. */
  revisionMinutes: number;
};

export type EngineInput = {
  /** ISO date 'YYYY-MM-DD' in the plan's timezone. */
  startDate: string;
  /** IANA timezone, e.g. 'Asia/Kolkata'. */
  timezone: string;
  /** Total available study minutes per day for this plan. */
  dailyAvailableMinutes: number;
  /** ISO weekday numbers 1=Mon .. 7=Sun. */
  weeklyOffDays: number[];
  /**
   * Optional daily window for placement (informational only — the engine
   * does not pack within the window yet; it only records the assumption).
   */
  studyWindow?: { start: string; end: string } | null;
  /** Selected revision intervals. Any combination, any order. */
  intervals: IntervalSpec[];
  topics: EngineTopicInput[];
  /**
   * Hour-of-day (0-23) used to anchor time-based (hours) intervals.
   * Default 9 → learning at 9am, R0 (1h) due 10am the same day.
   */
  anchorHour?: number;
};

// ─── Outputs ────────────────────────────────────────────────────────────────

export type GeneratedSession = {
  /** Stable idempotency key across regenerations. */
  localId: string;
  topicId: string;
  topicName: string;
  kind: 'learning' | 'revision';
  /** null for learning; 0 for R0 (immediate), 1 for R1, etc. */
  revisionIndex: number | null;
  revisionLabel: string;
  /** 'YYYY-MM-DD' in the plan timezone. */
  scheduledDate: string;
  /** ISO 8601 timestamp — only populated for 'hours' intervals. */
  dueAt: string | null;
  estimatedMinutes: number;
  /** localId of the learning session this revision was anchored to. */
  anchorLocalId: string | null;
  /** Always false for fixed revisions; retained for backward compatibility. */
  pushed: boolean;
  /** Always 0 for fixed revisions; retained for backward compatibility. */
  daysPushed: number;
  /** True when a fixed revision falls on a configured weekly off-day. */
  isOffDayRevision?: boolean;
};

export type OptionalRecommendation = {
  date: string;
  weekday: string;
  availableMinutes: number;
  nextTopicId: string;
  nextTopicName: string;
  nextTopicRequiredMinutes: number;
  message: string;
};

export type DayLoad = {
  date: string;
  weekday: string;
  totalMinutes: number;
  capacityMinutes: number;
  remainingMinutes: number;
  overloaded: boolean;
  learningMinutes: number;
  revisionMinutes: number;
  sessionCount: number;
  isOffDay: boolean;
  recommendation: OptionalRecommendation | null;
};

export type EngineSummary = {
  topicCount: number;
  learningSessions: number;
  revisionSessions: number;
  totalSessions: number;
  totalMinutes: number;
  totalHours: number;
  plannedDays: number;
  startDate: string;
  expectedEndDate: string;
  avgDailyMinutes: number;
  maxDailyMinutes: number;
  minDailyMinutes: number;
  overloadedDays: { date: string; minutes: number; overBy: number }[];
  pushedSessions: number;
  offDayRevisionSessions: number;
};

export type EngineSuccess = {
  ok: true;
  sessions: GeneratedSession[];
  days: DayLoad[];
  recommendations: OptionalRecommendation[];
  summary: EngineSummary;
  assumptions: string[];
  warnings: string[];
};

export type EngineFailure = {
  ok: false;
  reason: string;
  hint?: string;
  conflict?: {
    date: string;
    requiredMinutes: number;
    availableMinutes: number;
  };
};

export type EngineResult = EngineSuccess | EngineFailure;