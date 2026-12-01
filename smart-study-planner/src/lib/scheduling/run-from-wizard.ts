import { generateSchedule } from './engine';
import type { EngineResult } from './types';
import type { WizardState } from '@/components/plans/wizard-types';

export function runEngineFromWizard(state: WizardState): EngineResult {
  const topics = state.topics.filter(t => t.name.trim().length > 0);
  return generateSchedule({
    startDate: state.startDate,
    timezone: state.timezone,
    dailyAvailableMinutes: state.dailyHours * 60 + state.dailyMinutes,
    weeklyOffDays: state.weeklyOffDays,
    studyWindow:
      state.studyWindowStart && state.studyWindowEnd
        ? { start: state.studyWindowStart, end: state.studyWindowEnd }
        : null,
    intervals: state.intervals.map(iv => ({
      kind: iv.kind,
      offsetMinutes: iv.offsetMinutes,
    })),
    topics: topics.map(t => ({
      id: t.tempId,
      name: t.name.trim(),
      priority: t.priority,
      learningMinutes: t.learningMinutes,
      revisionMinutes: t.revisionMinutes,
    })),
    anchorHour: state.anchorHour,
  });
}