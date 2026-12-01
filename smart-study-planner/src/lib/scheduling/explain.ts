import type { EngineSuccess } from './types';
import { formatMinutes } from '@/lib/utils/duration';

export function summarizeForUI(result: EngineSuccess): string[] {
  const { summary } = result;
  return [
    `${summary.topicCount} topic${summary.topicCount === 1 ? '' : 's'}`,
    `${summary.learningSessions} learning + ${summary.revisionSessions} revisions = ${summary.totalSessions} sessions`,
    `Total workload: ${formatMinutes(summary.totalMinutes)} (${summary.totalHours}h)`,
    `Planned across ${summary.plannedDays} day${summary.plannedDays === 1 ? '' : 's'}`,
    `Start ${summary.startDate} → End ${summary.expectedEndDate}`,
    `Average ${formatMinutes(summary.avgDailyMinutes)}/day, max ${formatMinutes(summary.maxDailyMinutes)}/day`,
  ];
}