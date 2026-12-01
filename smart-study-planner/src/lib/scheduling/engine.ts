import type {
  EngineInput,
  EngineResult,
  EngineTopicInput,
  GeneratedSession,
  IntervalSpec,
  DayLoad,
} from './types';
import { labelIntervals, humanOffset } from './intervals';
import {
  addDays, diffDays, isoWeekday, weekdayName, zonedTimestamp,
} from './dates';

const PRIORITY_RANK: Record<EngineTopicInput['priority'], number> = {
  high: 0,
  medium: 1,
  low: 2,
};

const MAX_HORIZON_DAYS = 3650; // 10-year guardrail

export function generateSchedule(input: EngineInput): EngineResult {
  // ── Validate input ────────────────────────────────────────────────────────
  const validation = validateInput(input);
  if (!validation.ok) return validation;

  const {
    startDate, timezone, dailyAvailableMinutes,
    weeklyOffDays, intervals, topics,
  } = input;
  const anchorHour = input.anchorHour ?? 9;

  // Label intervals (R0, R1, ...) in ascending order.
  const labelledIntervals = labelIntervals(intervals);

  // Order topics: high → medium → low, then input order (stable).
  const ordered = [...topics].sort(
    (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority],
  );

  // ── State ─────────────────────────────────────────────────────────────────
  const dayUsage = new Map<string, number>();       // date → used minutes
  const daySessions = new Map<string, GeneratedSession[]>();
  const sessions: GeneratedSession[] = [];
  const offDaySet = new Set(weeklyOffDays);

  const isOff = (iso: string) => offDaySet.has(isoWeekday(iso));
  const used = (iso: string) => dayUsage.get(iso) ?? 0;
  const remaining = (iso: string) => dailyAvailableMinutes - used(iso);

  function advanceToWorkable(iso: string): string {
    let d = iso;
    let guard = 0;
    while (isOff(d)) {
      d = addDays(d, 1);
      if (++guard > 366) throw new Error('No workable day within a year.');
    }
    return d;
  }

  /**
   * Find the earliest date ≥ fromDate that has ≥ minutes of free capacity.
   * Tasks are NEVER split. If no day fits within the horizon, throws.
   */
  function findSlot(fromDate: string, minutes: number): string {
    let d = advanceToWorkable(fromDate);
    let guard = 0;
    while (remaining(d) < minutes) {
      d = addDays(d, 1);
      d = advanceToWorkable(d);
      if (++guard > MAX_HORIZON_DAYS) {
        throw new Error('Plan exceeds 10 years — please increase daily capacity.');
      }
    }
    return d;
  }

  function place(session: GeneratedSession) {
    sessions.push(session);
    dayUsage.set(
      session.scheduledDate,
      used(session.scheduledDate) + session.estimatedMinutes,
    );
    const list = daySessions.get(session.scheduledDate) ?? [];
    list.push(session);
    daySessions.set(session.scheduledDate, list);
  }

  // ── Phase 1: Learning sessions ────────────────────────────────────────────
  const learningLocalIdByTopic = new Map<string, string>();
  const learningDateByTopic = new Map<string, string>();

  let learningCursor = startDate;

  for (const topic of ordered) {
    const localId = `L:${topic.id}`;

    let date: string;
    try {
      date = findSlot(learningCursor, topic.learningMinutes);
    } catch (e) {
      return {
        ok: false,
        reason: `Cannot fit learning for "${topic.name}" within 10 years.`,
        hint: 'Increase daily available time or reduce topic duration.',
      };
    }

    place({
      localId,
      topicId: topic.id,
      topicName: topic.name,
      kind: 'learning',
      revisionIndex: null,
      revisionLabel: 'Learning',
      scheduledDate: date,
      dueAt: null,
      estimatedMinutes: topic.learningMinutes,
      anchorLocalId: null,
      pushed: false,
      daysPushed: 0,
    });

    learningLocalIdByTopic.set(topic.id, localId);
    learningDateByTopic.set(topic.id, date);
    learningCursor = date; // next topic may share the day if capacity remains
  }

  // ── Phase 2: Revisions ────────────────────────────────────────────────────
  // Process topics in schedule order so revision load is spread naturally.
  const orderedForRevisions = [...ordered].sort((a, b) => {
    const da = learningDateByTopic.get(a.id)!;
    const db = learningDateByTopic.get(b.id)!;
    return da.localeCompare(db);
  });

  for (const topic of orderedForRevisions) {
    const anchorLocalId = learningLocalIdByTopic.get(topic.id)!;
    const learningDate = learningDateByTopic.get(topic.id)!;

    labelledIntervals.forEach((iv, idx) => {
      const natural = naturalDue(learningDate, iv, anchorHour, timezone);
      const naturalDate = natural.date;

      let date: string;
      try {
        date = findSlot(naturalDate, topic.revisionMinutes);
      } catch {
        // Should be unreachable because we've already validated feasible horizon.
        date = addDays(naturalDate, MAX_HORIZON_DAYS);
      }

      const daysPushed = diffDays(naturalDate, date);

      place({
        localId: `R:${topic.id}:${idx}`,
        topicId: topic.id,
        topicName: topic.name,
        kind: 'revision',
        revisionIndex: idx,
        revisionLabel: iv.label ?? `R${idx}`,
        scheduledDate: date,
        dueAt: natural.dueAt,
        estimatedMinutes: topic.revisionMinutes,
        anchorLocalId,
        pushed: daysPushed > 0,
        daysPushed,
      });
    });
  }

  // ── Compute day breakdown ────────────────────────────────────────────────
  const allDates = [...dayUsage.keys()].sort();
  const days: DayLoad[] = allDates.map(date => {
    const list = daySessions.get(date) ?? [];
    const learningMinutes = sum(list, s => (s.kind === 'learning' ? s.estimatedMinutes : 0));
    const revisionMinutes = sum(list, s => (s.kind === 'revision' ? s.estimatedMinutes : 0));
    const totalMinutes = learningMinutes + revisionMinutes;
    return {
      date,
      weekday: weekdayName(date),
      totalMinutes,
      capacityMinutes: dailyAvailableMinutes,
      remainingMinutes: dailyAvailableMinutes - totalMinutes,
      overloaded: totalMinutes > dailyAvailableMinutes,
      learningMinutes,
      revisionMinutes,
      sessionCount: list.length,
    };
  });

  // ── Summary ───────────────────────────────────────────────────────────────
  const totalMinutes = days.reduce((a, d) => a + d.totalMinutes, 0);
  const maxDailyMinutes = Math.max(0, ...days.map(d => d.totalMinutes));
  const minDailyMinutes = Math.min(
    ...days.filter(d => d.totalMinutes > 0).map(d => d.totalMinutes),
  );
  const overloadedDays = days
    .filter(d => d.overloaded)
    .map(d => ({
      date: d.date,
      minutes: d.totalMinutes,
      overBy: d.totalMinutes - dailyAvailableMinutes,
    }));
  const pushedSessions = sessions.filter(s => s.pushed).length;

  const learningSessions = sessions.filter(s => s.kind === 'learning').length;
  const revisionSessions = sessions.filter(s => s.kind === 'revision').length;

  // ── Assumptions & warnings ────────────────────────────────────────────────
  const assumptions: string[] = [
    `All dates are computed in ${timezone}.`,
    `Revisions are anchored to the scheduled learning date (not actual completion).`,
    `1-hour (or sub-day) revisions retain exact due timestamps.`,
    `Day-based intervals snap to the calendar day they fall on.`,
    `Tasks are never split across days.`,
    `Tasks are never dropped — if a day overflows the plan extends forward.`,
    `Topics are scheduled high → medium → low priority.`,
  ];
  if (weeklyOffDays.length) {
    const names = weeklyOffDays
      .map(w => WEEKDAY_NAMES[w])
      .join(', ');
    assumptions.push(`No sessions scheduled on: ${names}.`);
  }
  if (input.studyWindow) {
    assumptions.push(
      `Preferred study window ${input.studyWindow.start}–${input.studyWindow.end} noted but not enforced by the scheduler.`,
    );
  }

  const warnings: string[] = [];
  if (pushedSessions > 0) {
    warnings.push(
      `${pushedSessions} session(s) were pushed from their natural due date due to capacity limits.`,
    );
  }
  if (overloadedDays.length > 0) {
    warnings.push(
      `${overloadedDays.length} day(s) exceed the daily capacity.`,
    );
  }

  return {
    ok: true,
    sessions: sortSessions(sessions),
    days,
    summary: {
      topicCount: topics.length,
      learningSessions,
      revisionSessions,
      totalSessions: sessions.length,
      totalMinutes,
      totalHours: Math.round((totalMinutes / 60) * 10) / 10,
      plannedDays: days.length,
      startDate: days[0]?.date ?? startDate,
      expectedEndDate: days[days.length - 1]?.date ?? startDate,
      avgDailyMinutes: days.length ? Math.round(totalMinutes / days.length) : 0,
      maxDailyMinutes,
      minDailyMinutes: Number.isFinite(minDailyMinutes) ? minDailyMinutes : 0,
      overloadedDays,
      pushedSessions,
    },
    assumptions,
    warnings,
  };
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function naturalDue(
  learningDate: string,
  interval: IntervalSpec,
  anchorHour: number,
  timezone: string,
): { date: string; dueAt: string | null } {
  if (interval.kind === 'hours') {
    // Compute exact timestamp by adding offset minutes to the anchor instant.
    const anchorTs = zonedTimestamp(learningDate, anchorHour, 0, timezone);
    const anchorMs = new Date(anchorTs).getTime();
    const dueMs = anchorMs + interval.offsetMinutes * 60_000;
    const dueAt = new Date(dueMs).toISOString();
    // Calendar date of the due timestamp in the plan timezone.
    const dueDate = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(new Date(dueMs));
    return { date: dueDate, dueAt };
  }
  // Day-based: add N calendar days to the learning date.
  const days = interval.offsetMinutes / 1440;
  return { date: addDays(learningDate, days), dueAt: null };
}

function sum<T>(items: T[], f: (t: T) => number): number {
  return items.reduce((a, t) => a + f(t), 0);
}

function sortSessions(sessions: GeneratedSession[]): GeneratedSession[] {
  return [...sessions].sort((a, b) => {
    const d = a.scheduledDate.localeCompare(b.scheduledDate);
    if (d !== 0) return d;
    // Within a day: learning first, then revisions by index.
    if (a.kind !== b.kind) return a.kind === 'learning' ? -1 : 1;
    return (a.revisionIndex ?? -1) - (b.revisionIndex ?? -1);
  });
}

const WEEKDAY_NAMES: Record<number, string> = {
  1: 'Monday', 2: 'Tuesday', 3: 'Wednesday', 4: 'Thursday',
  5: 'Friday', 6: 'Saturday', 7: 'Sunday',
};

// ─── Input validation ──────────────────────────────────────────────────────

function validateInput(input: EngineInput): EngineResult | { ok: true } {
  const fail = (reason: string, hint?: string): EngineResult => ({
    ok: false,
    reason,
    hint,
  });

  if (!input.topics.length) {
    return fail('Add at least one topic.', 'Topics drive the schedule.');
  }
  if (input.dailyAvailableMinutes < 15) {
    return fail(
      'Daily available time must be at least 15 minutes.',
      'Increase available time to fit real study sessions.',
    );
  }
  if (input.dailyAvailableMinutes > 24 * 60) {
    return fail('Daily available time cannot exceed 24 hours.');
  }
  if (!input.intervals.length) {
    return fail(
      'Select at least one revision interval.',
      'Even a single R1 (e.g. 24 hours) makes the plan useful.',
    );
  }
  if (input.intervals.some(iv => iv.offsetMinutes <= 0)) {
    return fail('Interval offsets must be greater than zero.');
  }

  const smallestLearning = Math.min(...input.topics.map(t => t.learningMinutes));
  if (smallestLearning > input.dailyAvailableMinutes) {
    const worst = input.topics.find(t => t.learningMinutes === smallestLearning)!;
    return fail(
      `"${worst.name}" needs ${smallestLearning} min but only ${input.dailyAvailableMinutes} min/day is available.`,
      'Either increase daily time or split the topic into smaller sub-topics.',
    );
  }

  const smallestRevision = Math.min(...input.topics.map(t => t.revisionMinutes));
  if (smallestRevision > input.dailyAvailableMinutes) {
    return fail(
      `A revision needs ${smallestRevision} min but only ${input.dailyAvailableMinutes} min/day is available.`,
      'Reduce revision duration or increase daily time.',
    );
  }

  if (input.topics.some(t => t.learningMinutes <= 0)) {
    return fail('Learning duration must be positive for every topic.');
  }
  if (input.topics.some(t => t.revisionMinutes <= 0)) {
    return fail('Revision duration must be positive for every topic.');
  }

  const ids = new Set(input.topics.map(t => t.id));
  if (ids.size !== input.topics.length) {
    return fail('Topic ids must be unique.');
  }

  const off = new Set(input.weeklyOffDays);
  if (off.size >= 7) {
    return fail(
      'You cannot mark all 7 days as off.',
      'Leave at least one workable day.',
    );
  }

  return { ok: true };
}

// ─── Explanation helpers (importable independently) ────────────────────────

export function explainIntervals(intervals: IntervalSpec[]): string {
  const labelled = labelIntervals(intervals);
  return labelled
    .map(iv => `${iv.label} (${humanOffset(iv.kind, iv.offsetMinutes)})`)
    .join(', ');
}