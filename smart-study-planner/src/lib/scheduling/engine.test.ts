import { describe, it, expect } from 'vitest';
import { generateSchedule } from './engine';
import type { EngineInput } from './types';

const base: EngineInput = {
  startDate: '2026-01-05', // Monday
  timezone: 'Asia/Kolkata',
  dailyAvailableMinutes: 120,
  weeklyOffDays: [],
  intervals: [
    { kind: 'hours', offsetMinutes: 60 },    // R0
    { kind: 'days', offsetMinutes: 1440 },   // R1
  ],
  topics: [
    { id: 't1', name: 'Algebra', priority: 'medium', learningMinutes: 90, revisionMinutes: 20 },
  ],
};

describe('generateSchedule — basics', () => {
  it('creates 1 learning + N revisions per topic', () => {
    const r = generateSchedule(base);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.sessions.filter(s => s.kind === 'learning')).toHaveLength(1);
    expect(r.sessions.filter(s => s.kind === 'revision')).toHaveLength(2);
    expect(r.sessions.every(s => s.estimatedMinutes > 0)).toBe(true);
  });

  it('labels revisions R0, R1 in ascending offset order', () => {
    const r = generateSchedule(base);
    if (!r.ok) throw new Error(r.reason);
    const revs = r.sessions.filter(s => s.kind === 'revision');
    expect(revs.map(s => s.revisionLabel)).toEqual(['R0', 'R1']);
  });

  it('is deterministic across identical inputs', () => {
    const a = generateSchedule(base);
    const b = generateSchedule(base);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });
});

describe('generateSchedule — Test A & B: Revision priority & Optional overview', () => {
  it('Test A & B: protects 90m revisions on due date, defers 60m learning, and recommends 30m optional overview', () => {
    // Day 1 (Mon 2026-01-05): T1, T2, T3 each learn 30m (total 90m) -> all 3 have 30m R1 due Day 2 (Tue 2026-01-06) = 90m revisions!
    // Topic T4 needs 60m learning. On Day 2, 90m revisions + 60m learning = 150m > 120m.
    // Expected: All 3 revisions (90m) stay on Day 2; T4 learning moves to Day 3; Day 2 gets a 30m optional overview recommendation.
    const r = generateSchedule({
      ...base,
      dailyAvailableMinutes: 120,
      intervals: [{ kind: 'days', offsetMinutes: 1440 }], // R1 (+1 day)
      topics: [
        { id: 't1', name: 'Topic 1', priority: 'high', learningMinutes: 30, revisionMinutes: 30 },
        { id: 't2', name: 'Topic 2', priority: 'high', learningMinutes: 30, revisionMinutes: 30 },
        { id: 't3', name: 'Topic 3', priority: 'high', learningMinutes: 30, revisionMinutes: 30 },
        { id: 't4', name: 'Topic 4', priority: 'medium', learningMinutes: 60, revisionMinutes: 20 },
      ],
    });

    expect(r.ok).toBe(true);
    if (!r.ok) return;

    // Day 2 (2026-01-06) must hold all 3 revisions (90 min) and NOT Topic 4 learning
    const day2Sessions = r.sessions.filter(s => s.scheduledDate === '2026-01-06');
    expect(day2Sessions.filter(s => s.kind === 'revision')).toHaveLength(3);
    expect(day2Sessions.some(s => s.topicId === 't4' && s.kind === 'learning')).toBe(false);

    // Topic 4 learning must move forward to Day 3 (2026-01-07)
    const t4Learn = r.sessions.find(s => s.topicId === 't4' && s.kind === 'learning')!;
    expect(t4Learn.scheduledDate).toBe('2026-01-07');

    // Test B: Optional 30-minute overview recommendation exists on Day 2, and is NOT a GeneratedSession
    const day2Load = r.days.find(d => d.date === '2026-01-06')!;
    expect(day2Load.totalMinutes).toBe(90);
    expect(day2Load.remainingMinutes).toBe(30);
    expect(day2Load.recommendation).not.toBeNull();
    expect(day2Load.recommendation?.availableMinutes).toBe(30);
    expect(day2Load.recommendation?.nextTopicName).toBe('Topic 4');

    // Overview is not counted in sessions or totalMinutes
    expect(r.summary.learningSessions).toBe(4);
    expect(r.summary.revisionSessions).toBe(4);
    expect(r.summary.totalSessions).toBe(8);
  });
});

describe('generateSchedule — Test C & G: Off-day revisions vs off-day learning', () => {
  it('Test C: keeps fixed revisions scheduled on Sunday even when Sunday is a weekly off-day', () => {
    // 2026-01-10 is Saturday. +1 day (1440m) is Sunday 2026-01-11.
    const r = generateSchedule({
      ...base,
      startDate: '2026-01-10', // Saturday
      weeklyOffDays: [7], // Sunday is off
      intervals: [{ kind: 'days', offsetMinutes: 1440 }],
      topics: [
        { id: 't1', name: 'Polity', priority: 'high', learningMinutes: 60, revisionMinutes: 20 },
      ],
    });

    expect(r.ok).toBe(true);
    if (!r.ok) return;

    const rev = r.sessions.find(s => s.kind === 'revision')!;
    expect(rev.scheduledDate).toBe('2026-01-11'); // Sunday
    expect(rev.isOffDayRevision).toBe(true);
    expect(rev.pushed).toBe(false);
    expect(rev.daysPushed).toBe(0);
  });

  it('Test G: never schedules new-topic learning on Sunday when Sunday is an off-day', () => {
    // Start on Sunday 2026-01-11 with Sunday as off-day -> learning must move to Monday 2026-01-12
    const r = generateSchedule({
      ...base,
      startDate: '2026-01-11', // Sunday
      weeklyOffDays: [7],
      intervals: [{ kind: 'days', offsetMinutes: 1440 }],
      topics: [
        { id: 't1', name: 'History', priority: 'high', learningMinutes: 60, revisionMinutes: 20 },
      ],
    });

    expect(r.ok).toBe(true);
    if (!r.ok) return;

    const learn = r.sessions.find(s => s.kind === 'learning')!;
    expect(learn.scheduledDate).toBe('2026-01-12'); // Monday
  });
});

describe('generateSchedule — Test D: Multiple revisions (R0, R1, R2, R3)', () => {
  it('schedules every selected revision on its exact natural due date', () => {
    const r = generateSchedule({
      ...base,
      startDate: '2026-01-05',
      intervals: [
        { kind: 'hours', offsetMinutes: 60 },    // R0: same day 2026-01-05
        { kind: 'days', offsetMinutes: 1440 },   // R1: +1d -> 2026-01-06
        { kind: 'days', offsetMinutes: 4320 },   // R2: +3d -> 2026-01-08
        { kind: 'days', offsetMinutes: 10080 },  // R3: +7d -> 2026-01-12
      ],
      topics: [
        { id: 't1', name: 'Economics', priority: 'high', learningMinutes: 60, revisionMinutes: 15 },
      ],
    });

    expect(r.ok).toBe(true);
    if (!r.ok) return;

    const revs = r.sessions.filter(s => s.kind === 'revision');
    expect(revs.map(s => ({ label: s.revisionLabel, date: s.scheduledDate, pushed: s.pushed }))).toEqual([
      { label: 'R0', date: '2026-01-05', pushed: false },
      { label: 'R1', date: '2026-01-06', pushed: false },
      { label: 'R2', date: '2026-01-08', pushed: false },
      { label: 'R3', date: '2026-01-12', pushed: false },
    ]);
  });
});

describe('generateSchedule — Test E: Strict daily capacity limit', () => {
  it('never exceeds 120 minutes on any date across multiple topics and revisions', () => {
    const r = generateSchedule({
      ...base,
      dailyAvailableMinutes: 120,
      intervals: [
        { kind: 'hours', offsetMinutes: 60 },
        { kind: 'days', offsetMinutes: 1440 },
        { kind: 'days', offsetMinutes: 4320 },
      ],
      topics: [
        { id: 'a', name: 'A', priority: 'high', learningMinutes: 60, revisionMinutes: 25 },
        { id: 'b', name: 'B', priority: 'high', learningMinutes: 60, revisionMinutes: 25 },
        { id: 'c', name: 'C', priority: 'medium', learningMinutes: 60, revisionMinutes: 25 },
        { id: 'd', name: 'D', priority: 'low', learningMinutes: 60, revisionMinutes: 25 },
      ],
    });

    expect(r.ok).toBe(true);
    if (!r.ok) return;

    for (const day of r.days) {
      expect(day.totalMinutes).toBeLessThanOrEqual(120);
      expect(day.overloaded).toBe(false);
    }
    expect(r.summary.overloadedDays).toHaveLength(0);
    expect(r.summary.pushedSessions).toBe(0);
  });
});

describe('generateSchedule — Test F: Impossible revision workload conflict', () => {
  it('returns an explicit scheduling conflict when fixed revisions on a single day exceed daily capacity', () => {
    // Daily capacity: 120m.
    // Topic has 80m revision, and two intervals land on the same day (e.g., 1h and 2h on start day) -> 160m revisions > 120m.
    const r = generateSchedule({
      ...base,
      dailyAvailableMinutes: 120,
      intervals: [
        { kind: 'hours', offsetMinutes: 60 },  // same day
        { kind: 'hours', offsetMinutes: 120 }, // same day
      ],
      topics: [
        { id: 't1', name: 'Dense Topic', priority: 'high', learningMinutes: 30, revisionMinutes: 80 },
      ],
    });

    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.reason).toMatch(/Scheduling conflict/);
    expect(r.conflict).toBeDefined();
    expect(r.conflict?.availableMinutes).toBe(120);
    expect(r.conflict?.requiredMinutes).toBeGreaterThan(120);
  });
});

describe('generateSchedule — Test H: Timezone and hourly intervals', () => {
  it('produces an exact due_at for 1h revisions in Asia/Kolkata and America/New_York', () => {
    const rIst = generateSchedule(base);
    expect(rIst.ok).toBe(true);
    if (!rIst.ok) return;
    const r0Ist = rIst.sessions.find(s => s.revisionLabel === 'R0')!;
    expect(r0Ist.dueAt).toBe('2026-01-05T04:30:00.000Z');

    const rNy = generateSchedule({ ...base, timezone: 'America/New_York' });
    expect(rNy.ok).toBe(true);
    if (!rNy.ok) return;
    const r0Ny = rNy.sessions.find(s => s.revisionLabel === 'R0')!;
    expect(r0Ny.dueAt).toBe('2026-01-05T15:00:00.000Z');
  });
});

describe('generateSchedule — priorities & validation', () => {
  it('schedules high priority topics before low priority ones', () => {
    const r = generateSchedule({
      ...base,
      dailyAvailableMinutes: 90,
      topics: [
        { id: 'low', name: 'Low', priority: 'low', learningMinutes: 60, revisionMinutes: 20 },
        { id: 'high', name: 'High', priority: 'high', learningMinutes: 60, revisionMinutes: 20 },
      ],
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const high = r.sessions.find(s => s.topicId === 'high' && s.kind === 'learning')!;
    const low = r.sessions.find(s => s.topicId === 'low' && s.kind === 'learning')!;
    expect(high.scheduledDate < low.scheduledDate).toBe(true);
  });

  it('rejects empty topic list, excessive topic duration, all-7 off-days, and duplicate ids', () => {
    expect(generateSchedule({ ...base, topics: [] }).ok).toBe(false);
    expect(
      generateSchedule({
        ...base,
        dailyAvailableMinutes: 30,
        topics: [{ id: 'a', name: 'Big', priority: 'high', learningMinutes: 90, revisionMinutes: 20 }],
      }).ok,
    ).toBe(false);
    expect(generateSchedule({ ...base, weeklyOffDays: [1, 2, 3, 4, 5, 6, 7] }).ok).toBe(false);
    expect(
      generateSchedule({
        ...base,
        topics: [
          { id: 'x', name: 'A', priority: 'high', learningMinutes: 30, revisionMinutes: 10 },
          { id: 'x', name: 'B', priority: 'high', learningMinutes: 30, revisionMinutes: 10 },
        ],
      }).ok,
    ).toBe(false);
  });
});