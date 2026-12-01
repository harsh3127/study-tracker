import type { IntervalSpec } from './types';

/** Preset intervals offered in the UI. */
export const INTERVAL_PRESETS = [
  { kind: 'hours' as const, offsetMinutes: 60, label: '1 hour' },
  { kind: 'days' as const, offsetMinutes: 1440, label: '24 hours' },
  { kind: 'days' as const, offsetMinutes: 4320, label: '3 days' },
  { kind: 'days' as const, offsetMinutes: 10080, label: '7 days' },
  { kind: 'days' as const, offsetMinutes: 21600, label: '15 days' },
  { kind: 'days' as const, offsetMinutes: 43200, label: '30 days' },
  { kind: 'days' as const, offsetMinutes: 64800, label: '45 days' },
] as const;

/** Assign R0, R1, R2… labels in ascending offset order. */
export function labelIntervals(intervals: IntervalSpec[]): IntervalSpec[] {
  return [...intervals]
    .sort((a, b) => a.offsetMinutes - b.offsetMinutes)
    .map((iv, i) => ({ ...iv, label: `R${i}` }));
}

/** Human-readable offset ("1 hour", "3 days"). */
export function humanOffset(kind: 'hours' | 'days', offsetMinutes: number): string {
  if (kind === 'hours') {
    if (offsetMinutes < 60) return `${offsetMinutes} min`;
    const h = offsetMinutes / 60;
    return h === 1 ? '1 hour' : `${h} hours`;
  }
  const d = offsetMinutes / 1440;
  return d === 1 ? '24 hours' : `${d} days`;
}