import type { Database } from '@/types/database';

type PlanStatus = Database['public']['Tables']['study_plans']['Row']['status'];
type SessionStatus = Database['public']['Tables']['study_sessions']['Row']['status'];

export const PLAN_STATUS_LABEL: Record<PlanStatus, string> = {
  active: 'Active',
  paused: 'Paused',
  completed: 'Completed',
  archived: 'Archived',
};

export const PLAN_STATUS_STYLE: Record<PlanStatus, string> = {
  active: 'bg-success/10 text-success border-success/30',
  paused: 'bg-warning/10 text-warning-foreground border-warning/40',
  completed: 'bg-primary/10 text-primary border-primary/30',
  archived: 'bg-muted text-muted-foreground border-border',
};

export const SESSION_STATUS_LABEL: Record<SessionStatus, string> = {
  pending: 'Pending',
  completed: 'Completed',
  skipped: 'Skipped',
  overdue: 'Overdue',
};

export const SESSION_STATUS_STYLE: Record<SessionStatus, string> = {
  pending: 'bg-secondary text-secondary-foreground',
  completed: 'bg-success/15 text-success',
  skipped: 'bg-muted text-muted-foreground',
  overdue: 'bg-destructive/10 text-destructive',
};

/** Effective status at read time — matches the `effective_session_status` SQL fn. */
export function effectiveStatus(
  status: SessionStatus,
  scheduledDate: string,
  timezone: string,
): SessionStatus {
  if (status === 'completed' || status === 'skipped') return status;
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());
  return scheduledDate < today ? 'overdue' : 'pending';
}