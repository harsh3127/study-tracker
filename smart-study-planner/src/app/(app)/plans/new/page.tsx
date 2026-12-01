'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { runEngineFromWizard } from '@/lib/scheduling/run-from-wizard';
import {
  initialState,
  validateBasics,
  validateTopics,
  validateRevisions,
  type WizardState,
  type SavePlanPayload,
} from '@/components/plans/wizard-types';
import { WizardSteps } from '@/components/plans/wizard-steps';
import { StepBasics } from '@/components/plans/step-basics';
import { StepTopics } from '@/components/plans/step-topics';
import { StepRevisions } from '@/components/plans/step-revisions';
import { StepReview } from '@/components/plans/step-review';

export default function CreatePlanPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [step, setStep] = useState(0);
  const [state, setState] = useState<WizardState>(() => initialState());
  const [stepError, setStepError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  function patch(p: Partial<WizardState>) {
    setState(prev => ({ ...prev, ...p }));
    setStepError(null);
  }

  const result = useMemo(() => runEngineFromWizard(state), [state]);

  function next() {
    setStepError(null);
    if (step === 0) {
      const err = validateBasics(state);
      if (err) return setStepError(err);
    }
    if (step === 1) {
      const err = validateTopics(state);
      if (err) return setStepError(err);
    }
    if (step === 2) {
      const err = validateRevisions(state);
      if (err) return setStepError(err);
    }
    setStep(s => Math.min(3, s + 1));
  }

  function back() {
    setStepError(null);
    setStep(s => Math.max(0, s - 1));
  }

  async function save() {
    setSaveError(null);
    setSaving(true);
    try {
      if (!result.ok) {
        setSaveError(result.reason);
        return;
      }

      const topics = state.topics.filter(t => t.name.trim().length > 0);
      const topicTempIdToPosition = new Map(topics.map((t, i) => [t.tempId, i]));

      const payload: SavePlanPayload = {
        name: state.name.trim(),
        description: state.description.trim(),
        startDate: state.startDate,
        dailyAvailableMinutes: state.dailyHours * 60 + state.dailyMinutes,
        timezone: state.timezone,
        weeklyOffDays: state.weeklyOffDays,
        studyWindowStart: state.studyWindowStart,
        studyWindowEnd: state.studyWindowEnd,
        intervals: state.intervals.map(iv => ({
          kind: iv.kind,
          offsetMinutes: iv.offsetMinutes,
        })),
        topics: topics.map(t => ({
          name: t.name.trim(),
          priority: t.priority,
          difficulty: t.difficulty,
          learningMinutes: t.learningMinutes,
          revisionMinutes: t.revisionMinutes,
        })),
      };

      // Build session payload for the RPC.
      // The RPC expects `topic_temp_id` — we send positions and resolve them server-side.
      const sessions = result.sessions.map(s => ({
        local_id: s.localId,
        kind: s.kind,
        revision_index: s.revisionIndex,
        revision_label: s.revisionLabel,
        topic_temp_id: `topic:${topicTempIdToPosition.get(s.topicId)!}`,
        scheduled_date: s.scheduledDate,
        due_at: s.dueAt,
        estimated_minutes: s.estimatedMinutes,
        anchor_local_id: s.anchorLocalId,
      }));

      const intervals = state.intervals
        .slice()
        .sort((a, b) => a.offsetMinutes - b.offsetMinutes)
        .map((iv, i) => ({
          label: `R${i}`,
          kind: iv.kind,
          offset_minutes: iv.offsetMinutes,
          sort_order: i,
        }));

      const plan = {
        name: payload.name,
        description: payload.description,
        start_date: payload.startDate,
        daily_available_minutes: payload.dailyAvailableMinutes,
        weekly_off_days: payload.weeklyOffDays,
        study_window_start: payload.studyWindowStart,
        study_window_end: payload.studyWindowEnd,
        timezone: payload.timezone,
        expected_end_date: result.summary.expectedEndDate,
        generation_summary: result.summary,
        schedule_assumptions: result.assumptions,
      };

      const topicsPayload = payload.topics.map((t, i) => ({
        temp_id: `topic:${i}`,
        name: t.name,
        position: i,
        priority: t.priority,
        difficulty: t.difficulty,
        learning_minutes: t.learningMinutes,
        revision_minutes: t.revisionMinutes,
        notes: null,
      }));

      const res = await fetch('/api/plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan,
          topics: topicsPayload,
          intervals,
          sessions,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? 'Failed to save plan');

      toast({ title: 'Plan created', description: 'Opening your plan…' });
      router.push(`/plans/${data.planId}`);
      router.refresh();
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Create Study Plan</h1>
        <p className="text-sm text-muted-foreground">
          Four quick steps to a fully-scheduled plan with spaced revisions.
        </p>
      </div>

      <WizardSteps current={step} />

      <div className="rounded-lg border bg-card p-5">
        {step === 0 && <StepBasics state={state} onChange={patch} />}
        {step === 1 && <StepTopics state={state} onChange={patch} />}
        {step === 2 && <StepRevisions state={state} onChange={patch} />}
        {step === 3 && (
          <StepReview
            result={result}
            onSave={save}
            onBack={back}
            saving={saving}
            saveError={saveError}
          />
        )}

        {stepError && (
          <div className="mt-4 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
            {stepError}
          </div>
        )}

        {step < 3 && (
          <div className="mt-6 pt-4 border-t flex justify-between">
            <Button variant="ghost" onClick={back} disabled={step === 0}>
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              Back
            </Button>
            <Button onClick={next}>
              Continue
              <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}