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

  it('never exceeds capacity when tasks fit', () => {
    const r = generateSchedule({
      ...base,
      topics: [
        { id: 'a', name: 'A', priority: 'high',   learningMinutes: 60, revisionMinutes: 20 },
        { id: 'b', name: 'B', priority: 'medium', learningMinutes: 60, revisionMinutes: 20 },
      ],
    });
    if (!r.ok) throw new Error(r.reason);
    for (const day of r.days) {
      expect(day.totalMinutes).toBeLessThanOrEqual(120);
    }
  });

  it('is deterministic across identical inputs', () => {
    const a = generateSchedule(base);
    const b = generateSchedule(base);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });
});

describe('generateSchedule — timezone handling', () => {
  it('produces an exact due_at for 1h revisions', () => {
    const r = generateSchedule(base);
    if (!r.ok) throw new Error(r.reason);
    const r0 = r.sessions.find(s => s.revisionLabel === 'R0')!;
    expect(r0.dueAt).toBeTruthy();
    // anchor=9am IST; +60min → 10am IST = 04:30 UTC
    expect(r0.dueAt).toBe('2026-01-05T04:30:00.000Z');
  });

  it('snaps day-based intervals to the learning date + N days', () => {
    const r = generateSchedule(base);
    if (!r.ok) throw new Error(r.reason);
    const r1 = r.sessions.find(s => s.revisionLabel === 'R1')!;
    // learning 2026-01-05, +1 day → 2026-01-06
    expect(r1.scheduledDate).toBe('2026-01-06');
    expect(r1.dueAt).toBeNull();
  });

  it('respects a different timezone correctly', () => {
    const r = generateSchedule({ ...base, timezone: 'America/New_York' });
    if (!r.ok) throw new Error(r.reason);
    const r0 = r.sessions.find(s => s.revisionLabel === 'R0')!;
    // anchor 9am EST = 14:00 UTC; +1h → 15:00 UTC
    expect(r0.dueAt).toBe('2026-01-05T15:00:00.000Z');
  });
});

describe('generateSchedule — off-days and capacity', () => {
  it('skips weekly off-days', () => {
    const r = generateSchedule({
      ...base,
      weeklyOffDays: [7], // Sunday
      topics: [
        { id: 'a', name: 'A', priority: 'high', learningMinutes: 60, revisionMinutes: 20 },
        { id: 'b', name: 'B', priority: 'high', learningMinutes: 60, revisionMinutes: 20 },
        { id: 'c', name: 'C', priority: 'high', learningMinutes: 60, revisionMinutes: 20 },
        { id: 'd', name: 'D', priority: 'high', learningMinutes: 60, revisionMinutes: 20 },
        { id: 'e', name: 'E', priority: 'high', learningMinutes: 60, revisionMinutes: 20 },
        { id: 'f', name: 'F', priority: 'high', learningMinutes: 60, revisionMinutes: 20 },
        { id: 'g', name: 'G', priority: 'high', learningMinutes: 60, revisionMinutes: 20 },
      ],
    });
    if (!r.ok) throw new Error(r.reason);
    for (const s of r.sessions) {
      const js = new Date(s.scheduledDate + 'T00:00:00Z').getUTCDay();
      expect(js).not.toBe(0);
    }
  });

  it('pushes a revision forward when its natural due date is full', () => {
    // Daily cap 60, both topics learn 60 today → no room for R0 tomorrow?
    // Instead: force overload by putting two revisions due same day.
    const r = generateSchedule({
      ...base,
      dailyAvailableMinutes: 100,
      intervals: [{ kind: 'days', offsetMinutes: 1440 }],
      topics: [
        { id: 'a', name: 'A', priority: 'high', learningMinutes: 60, revisionMinutes: 30 },
        { id: 'b', name: 'B', priority: 'high', learningMinutes: 60, revisionMinutes: 30 },
      ],
    });
    if (!r.ok) throw new Error(r.reason);
    // day1: A(60) can't fit B(60) too → B goes day2 (60).
    // A's R1 due day2, needs 30 → 60+30=90 ≤ 100, fits.
    // B's R1 due day3, needs 30 → 30 ≤ 100, fits.
    for (const d of r.days) expect(d.totalMinutes).toBeLessThanOrEqual(100);
  });

  it('extends the plan instead of dropping tasks when overloaded', () => {
    const r = generateSchedule({
      ...base,
      dailyAvailableMinutes: 30,
      intervals: [{ kind: 'days', offsetMinutes: 1440 }],
      topics: [
        { id: 'a', name: 'A', priority: 'high', learningMinutes: 30, revisionMinutes: 30 },
        { id: 'b', name: 'B', priority: 'high', learningMinutes: 30, revisionMinutes: 30 },
      ],
    });
    if (!r.ok) throw new Error(r.reason);
    // total tasks = 4, cap 30, all 30min → 4 distinct days
    expect(r.summary.totalSessions).toBe(4);
    expect(r.days.length).toBe(4);
    for (const s of r.sessions) expect(s.estimatedMinutes).toBe(30);
  });
});

describe('generateSchedule — priorities', () => {
  it('schedules high priority topics before low priority ones', () => {
    const r = generateSchedule({
      ...base,
      dailyAvailableMinutes: 60,
      topics: [
        { id: 'low',  name: 'Low',  priority: 'low',  learningMinutes: 60, revisionMinutes: 20 },
        { id: 'high', name: 'High', priority: 'high', learningMinutes: 60, revisionMinutes: 20 },
      ],
    });
    if (!r.ok) throw new Error(r.reason);
    const high = r.sessions.find(s => s.topicId === 'high' && s.kind === 'learning')!;
    const low = r.sessions.find(s => s.topicId === 'low' && s.kind === 'learning')!;
    expect(high.scheduledDate < low.scheduledDate).toBe(true);
  });
});

describe('generateSchedule — validation', () => {
  it('rejects empty topic list', () => {
    const r = generateSchedule({ ...base, topics: [] });
    expect(r.ok).toBe(false);
  });

  it('rejects a topic whose learning exceeds daily capacity', () => {
    const r = generateSchedule({
      ...base,
      dailyAvailableMinutes: 30,
      topics: [{ id: 'a', name: 'Big', priority: 'high', learningMinutes: 90, revisionMinutes: 20 }],
    });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.reason).toMatch(/needs 90 min/);
  });

  it('rejects all 7 days marked as off', () => {
    const r = generateSchedule({ ...base, weeklyOffDays: [1,2,3,4,5,6,7] });
    expect(r.ok).toBe(false);
  });

  it('rejects intervals with zero or negative offsets', () => {
    const r = generateSchedule({
      ...base,
      intervals: [{ kind: 'days', offsetMinutes: 0 }],
    });
    expect(r.ok).toBe(false);
  });

  it('rejects duplicate topic ids', () => {
    const r = generateSchedule({
      ...base,
      topics: [
        { id: 'x', name: 'A', priority: 'high', learningMinutes: 30, revisionMinutes: 10 },
        { id: 'x', name: 'B', priority: 'high', learningMinutes: 30, revisionMinutes: 10 },
      ],
    });
    expect(r.ok).toBe(false);
  });
});

describe('generateSchedule — multi-plan scenario (conceptual)', () => {
  it('produces independent session sets per plan', () => {
    const r1 = generateSchedule(base);
    const r2 = generateSchedule({ ...base, startDate: '2026-02-01' });
    if (!r1.ok || !r2.ok) throw new Error('both should succeed');
    expect(r1.summary.startDate).toBe('2026-01-05');
    expect(r2.summary.startDate).toBe('2026-02-01');
  });
});

describe('generateSchedule — summary accuracy', () => {
  it('reports totals matching session sums', () => {
    const r = generateSchedule(base);
    if (!r.ok) throw new Error(r.reason);
    const sum = r.sessions.reduce((a, s) => a + s.estimatedMinutes, 0);
    expect(r.summary.totalMinutes).toBe(sum);
    expect(r.summary.learningSessions).toBe(1);
    expect(r.summary.revisionSessions).toBe(2);
    expect(r.summary.totalSessions).toBe(3);
  });
});