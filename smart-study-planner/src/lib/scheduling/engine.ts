import type {
  EngineInput,
  EngineResult,
  EngineTopicInput,
  GeneratedSession,
  IntervalSpec,
  DayLoad,
  OptionalRecommendation,
} from './types';
import { labelIntervals, humanOffset } from './intervals';
import {
  addDays, isoWeekday, weekdayName, zonedTimestamp,
} from './dates';

const PRIORITY_RANK: Record<EngineTopicInput['priority'], number> = {
  high: 0,
  medium: 1,
  low: 2,
};

const MAX_HORIZON_DAYS = 3650; // 10-year guardrail
const MIN_OVERVIEW_MINUTES = 10;

export function generateSchedule(input: EngineInput): EngineResult {
  // ── 1. Validate input ─────────────────────────────────────────────────────
  const validation = validateInput(input);
  if (!validation.ok) return validation;

  const {
    startDate, timezone, dailyAvailableMinutes,
    weeklyOffDays, intervals, topics,
  } = input;
  const anchorHour = input.anchorHour ?? 9;

  // Label intervals (R0, R1, ...) in ascending offset order.
  const labelledIntervals = labelIntervals(intervals);

  // Order topics: high → medium → low, preserving input order within ties.
  const ordered = [...topics].sort(
    (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority],
  );

  // ── 2. State ──────────────────────────────────────────────────────────────
  const dayUsage = new Map<string, number>(); // date → total committed minutes (learning + revisions)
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

  function commitSession(session: GeneratedSession) {
    sessions.push(session);
    dayUsage.set(
      session.scheduledDate,
      used(session.scheduledDate) + session.estimatedMinutes,
    );
    const list = daySessions.get(session.scheduledDate) ?? [];
    list.push(session);
    daySessions.set(session.scheduledDate, list);
  }

  /**
   * Pre-calculate the exact fixed revision footprints if `topic` is learned on `learningDate`.
   * Revisions NEVER move from their natural due date and NEVER skip off-days.
   */
  function projectRevisions(
    topic: EngineTopicInput,
    learningDate: string,
    anchorLocalId: string,
  ): GeneratedSession[] {
    return labelledIntervals.map((iv, idx) => {
      const natural = naturalDue(learningDate, iv, anchorHour, timezone);
      return {
        localId: `R:${topic.id}:${idx}`,
        topicId: topic.id,
        topicName: topic.name,
        kind: 'revision',
        revisionIndex: idx,
        revisionLabel: iv.label ?? `R${idx}`,
        scheduledDate: natural.date,
        dueAt: natural.dueAt,
        estimatedMinutes: topic.revisionMinutes,
        anchorLocalId,
        pushed: false,
        daysPushed: 0,
        isOffDayRevision: isOff(natural.date),
      };
    });
  }

  /**
   * Check whether placing `topic` on `candidateDate` keeps `candidateDate` AND every
   * resulting fixed revision date strictly <= dailyAvailableMinutes.
   */
  function canPlaceTopicOn(
    topic: EngineTopicInput,
    candidateDate: string,
    projectedRevs: GeneratedSession[],
  ): { ok: true } | { ok: false; conflictDate: string; requiredMinutes: number } {
    // Accumulate incremental minutes per date for this topic (learning + all its revisions).
    const deltaByDate = new Map<string, number>();
    deltaByDate.set(candidateDate, topic.learningMinutes);

    for (const rev of projectedRevs) {
      deltaByDate.set(
        rev.scheduledDate,
        (deltaByDate.get(rev.scheduledDate) ?? 0) + rev.estimatedMinutes,
      );
    }

    for (const [date, delta] of deltaByDate.entries()) {
      const projectedTotal = used(date) + delta;
      if (projectedTotal > dailyAvailableMinutes) {
        return {
          ok: false,
          conflictDate: date,
          requiredMinutes: projectedTotal,
        };
      }
    }

    return { ok: true };
  }

  // ── 3. Verify intrinsic topic feasibility (same-day revision collisions) ──
  for (const topic of ordered) {
    const sampleRevs = projectRevisions(topic, startDate, `L:${topic.id}`);
    const check = canPlaceTopicOn(topic, startDate, sampleRevs);
    if (!check.ok && used(check.conflictDate) === 0) {
      return {
        ok: false,
        reason: `Scheduling conflict on ${check.conflictDate}: "${topic.name}" requires ${check.requiredMinutes} min of fixed work on a single day, exceeding your daily limit of ${dailyAvailableMinutes} min.`,
        hint: 'Increase daily available minutes, reduce topic/revision duration, or remove overlapping same-day intervals.',
        conflict: {
          date: check.conflictDate,
          requiredMinutes: check.requiredMinutes,
          availableMinutes: dailyAvailableMinutes,
        },
      };
    }
  }

  // ── 4. Revision-First Learning Placement ──────────────────────────────────
  // Revisions are protected first: each learning session is placed on the earliest
  // workable date >= learningCursor where both the learning session AND all of its
  // exact natural-due-date revisions fit within dailyAvailableMinutes.
  let learningCursor = startDate;
  const deferredOverviewByDate = new Map<
    string,
    { topic: EngineTopicInput; availableMinutes: number }
  >();

  for (const topic of ordered) {
    const localId = `L:${topic.id}`;
    let candidate = advanceToWorkable(learningCursor);
    let guard = 0;
    let placedDate: string | null = null;

    while (guard++ <= MAX_HORIZON_DAYS) {
      const projectedRevs = projectRevisions(topic, candidate, localId);
      const fit = canPlaceTopicOn(topic, candidate, projectedRevs);

      if (fit.ok) {
        // Commit learning session
        commitSession({
          localId,
          topicId: topic.id,
          topicName: topic.name,
          kind: 'learning',
          revisionIndex: null,
          revisionLabel: 'Learning',
          scheduledDate: candidate,
          dueAt: null,
          estimatedMinutes: topic.learningMinutes,
          anchorLocalId: null,
          pushed: false,
          daysPushed: 0,
        });

        // Immediately lock in all fixed revisions on their exact natural due dates
        for (const rev of projectedRevs) {
          commitSession(rev);
        }

        placedDate = candidate;
        break;
      }

      // If this day had partial remaining time (e.g. revisions consumed 90/120 min,
      // leaving 30 min while this topic needs 60 min), record an optional overview candidate.
      const rem = remaining(candidate);
      if (
        rem >= MIN_OVERVIEW_MINUTES &&
        rem < topic.learningMinutes &&
        !deferredOverviewByDate.has(candidate)
      ) {
        deferredOverviewByDate.set(candidate, {
          topic,
          availableMinutes: rem,
        });
      }

      candidate = advanceToWorkable(addDays(candidate, 1));
    }

    if (!placedDate) {
      return {
        ok: false,
        reason: `Scheduling conflict: cannot fit "${topic.name}" and its fixed revisions within daily capacity (${dailyAvailableMinutes} min/day).`,
        hint: 'Increase daily available time, reduce revision frequency, or shorten session durations.',
        conflict: {
          date: candidate,
          requiredMinutes: topic.learningMinutes,
          availableMinutes: dailyAvailableMinutes,
        },
      };
    }

    // Subsequent topics start checking from the same day (if remaining capacity allows)
    learningCursor = placedDate;
  }

  // ── 5. Sort & Strict Final Validation ─────────────────────────────────────
  const sortedSessions = sortSessions(sessions);

  // Verify every revision stayed on its exact natural due date and zero days exceed capacity
  for (const [date, total] of dayUsage.entries()) {
    if (total > dailyAvailableMinutes) {
      return {
        ok: false,
        reason: `Scheduling conflict on ${date}: required ${total} min exceeds daily available limit of ${dailyAvailableMinutes} min.`,
        hint: 'Adjust daily available time or revision intervals.',
        conflict: {
          date,
          requiredMinutes: total,
          availableMinutes: dailyAvailableMinutes,
        },
      };
    }
  }

  // ── 6. Build Day Breakdown & Optional Overview Recommendations ────────────
  const allDates = [...dayUsage.keys()].sort();
  const recommendations: OptionalRecommendation[] = [];

  const days: DayLoad[] = allDates.map(date => {
    const list = daySessions.get(date) ?? [];
    const learningMinutes = sum(list, s => (s.kind === 'learning' ? s.estimatedMinutes : 0));
    const revisionMinutes = sum(list, s => (s.kind === 'revision' ? s.estimatedMinutes : 0));
    const totalMinutes = learningMinutes + revisionMinutes;
    const remainingMinutes = dailyAvailableMinutes - totalMinutes;
    const offDay = isOff(date);

    let recommendation: OptionalRecommendation | null = null;

    // Check if a topic was deferred from this date due to insufficient remaining capacity,
    // or if an off-day with revisions has unused time and an upcoming topic exists.
    const deferred = deferredOverviewByDate.get(date);
    if (deferred && remainingMinutes >= MIN_OVERVIEW_MINUTES) {
      recommendation = {
        date,
        weekday: weekdayName(date),
        availableMinutes: remainingMinutes,
        nextTopicId: deferred.topic.id,
        nextTopicName: deferred.topic.name,
        nextTopicRequiredMinutes: deferred.topic.learningMinutes,
        message: `Use your remaining ${remainingMinutes} minutes to preview "${deferred.topic.name}" (full session requires ${deferred.topic.learningMinutes} min).`,
      };
    } else if (offDay && revisionMinutes > 0 && remainingMinutes >= MIN_OVERVIEW_MINUTES) {
      // Find the next topic scheduled after this off-day to suggest a light preview
      const nextLearning = sortedSessions.find(
        s => s.kind === 'learning' && s.scheduledDate > date,
      );
      if (nextLearning && remainingMinutes < nextLearning.estimatedMinutes) {
        recommendation = {
          date,
          weekday: weekdayName(date),
          availableMinutes: remainingMinutes,
          nextTopicId: nextLearning.topicId,
          nextTopicName: nextLearning.topicName,
          nextTopicRequiredMinutes: nextLearning.estimatedMinutes,
          message: `Optional off-day preview: use your remaining ${remainingMinutes} minutes to skim "${nextLearning.topicName}".`,
        };
      }
    }

    if (recommendation) {
      recommendations.push(recommendation);
    }

    return {
      date,
      weekday: weekdayName(date),
      totalMinutes,
      capacityMinutes: dailyAvailableMinutes,
      remainingMinutes,
      overloaded: totalMinutes > dailyAvailableMinutes,
      learningMinutes,
      revisionMinutes,
      sessionCount: list.length,
      isOffDay: offDay,
      recommendation,
    };
  });

  // ── 7. Summary & Metadata ─────────────────────────────────────────────────
  const totalMinutes = days.reduce((a, d) => a + d.totalMinutes, 0);
  const maxDailyMinutes = Math.max(0, ...days.map(d => d.totalMinutes));
  const minDailyMinutes = Math.min(
    ...days.filter(d => d.totalMinutes > 0).map(d => d.totalMinutes),
  );
  const learningSessions = sortedSessions.filter(s => s.kind === 'learning').length;
  const revisionSessions = sortedSessions.filter(s => s.kind === 'revision').length;
  const offDayRevisionSessions = sortedSessions.filter(
    s => s.kind === 'revision' && s.isOffDayRevision,
  ).length;

  const assumptions: string[] = [
    `All dates are computed in ${timezone}.`,
    `Fixed revisions take highest priority and are always scheduled on their exact natural due date.`,
    `Daily available time (${dailyAvailableMinutes} min) is strictly enforced on every day.`,
    `New-topic learning adapts around fixed revisions and is never split across days.`,
    `1-hour (or sub-day) revisions retain exact due timestamps.`,
    `Topics are scheduled high → medium → low priority.`,
  ];

  if (weeklyOffDays.length) {
    const names = weeklyOffDays.map(w => WEEKDAY_NAMES[w]).join(', ');
    assumptions.push(
      `New-topic learning is skipped on weekly off-days (${names}), while fixed due revisions still occur on those days.`,
    );
  }

  if (input.studyWindow) {
    assumptions.push(
      `Preferred study window ${input.studyWindow.start}–${input.studyWindow.end} noted but not enforced by the scheduler.`,
    );
  }

  const warnings: string[] = [];
  if (offDayRevisionSessions > 0) {
    warnings.push(
      `${offDayRevisionSessions} fixed revision(s) fall on your weekly off-day(s) to preserve exact spaced-repetition intervals.`,
    );
  }

  return {
    ok: true,
    sessions: sortedSessions,
    days,
    recommendations,
    summary: {
      topicCount: topics.length,
      learningSessions,
      revisionSessions,
      totalSessions: sortedSessions.length,
      totalMinutes,
      totalHours: Math.round((totalMinutes / 60) * 10) / 10,
      plannedDays: days.length,
      startDate: days[0]?.date ?? startDate,
      expectedEndDate: days[days.length - 1]?.date ?? startDate,
      avgDailyMinutes: days.length ? Math.round(totalMinutes / days.length) : 0,
      maxDailyMinutes,
      minDailyMinutes: Number.isFinite(minDailyMinutes) ? minDailyMinutes : 0,
      overloadedDays: [],
      pushedSessions: 0,
      offDayRevisionSessions,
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
    const anchorTs = zonedTimestamp(learningDate, anchorHour, 0, timezone);
    const anchorMs = new Date(anchorTs).getTime();
    const dueMs = anchorMs + interval.offsetMinutes * 60_000;
    const dueAt = new Date(dueMs).toISOString();
    const dueDate = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(dueMs));
    return { date: dueDate, dueAt };
  }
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
    // Within a day: fixed revisions first, then new learning
    if (a.kind !== b.kind) return a.kind === 'revision' ? -1 : 1;
    if (a.kind === 'revision' && b.kind === 'revision') {
      const idxDiff = (a.revisionIndex ?? 0) - (b.revisionIndex ?? 0);
      if (idxDiff !== 0) return idxDiff;
    }
    return a.localId.localeCompare(b.localId);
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

  const largestLearning = Math.max(...input.topics.map(t => t.learningMinutes));
  if (largestLearning > input.dailyAvailableMinutes) {
    const worst = input.topics.find(t => t.learningMinutes === largestLearning)!;
    return fail(
      `"${worst.name}" needs ${largestLearning} min to learn, exceeding your daily limit of ${input.dailyAvailableMinutes} min/day.`,
      'Either increase daily time or split the topic into smaller sub-topics.',
    );
  }

  const largestRevision = Math.max(...input.topics.map(t => t.revisionMinutes));
  if (largestRevision > input.dailyAvailableMinutes) {
    const worst = input.topics.find(t => t.revisionMinutes === largestRevision)!;
    return fail(
      `Revision for "${worst.name}" needs ${largestRevision} min, exceeding your daily limit of ${input.dailyAvailableMinutes} min/day.`,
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