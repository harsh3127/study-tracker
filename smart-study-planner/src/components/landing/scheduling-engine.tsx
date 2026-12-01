import { CalendarDays, Clock, Cpu, ShieldAlert } from 'lucide-react';

const inputs = [
  { code: 'A', label: 'Total daily study time available for the plan' },
  { code: 'B', label: 'First-time learning duration for each topic' },
  { code: 'C', label: 'Duration required for each revision session' },
  { code: 'D', label: 'Selected spaced repetition revision intervals' },
  { code: 'E', label: 'Weekly off-days and rest days' },
  { code: 'F', label: 'Preferred daily study time window' },
  { code: 'G', label: 'Daily maximum workload cap' },
];

export function SchedulingEngine() {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
            <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Constraint-Aware Study Schedule Maker</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            A Study Schedule That Understands Your Available Time
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg">
            Instead of blindly dividing chapters by calendar days, Studybaazi calculates real
            session durations and revision carry-over before placing tasks on your schedule.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: 7 Scheduling Parameters */}
          <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-6 sm:p-7 shadow-sm">
            <h3 className="text-lg font-semibold mb-2">
              7 Parameters Evaluated by the Engine
            </h3>
            <p className="text-sm text-muted-foreground mb-5">
              Every generated timetable respects your real constraints:
            </p>
            <ul className="space-y-3">
              {inputs.map((item) => (
                <li key={item.code} className="flex items-start gap-3 text-sm">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-bold text-primary">
                    {item.code}
                  </span>
                  <span className="text-foreground pt-0.5">{item.label}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Illustrative Walkthrough Example */}
          <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
                <h3 className="text-lg font-semibold">
                  Illustrative Allocation Example
                </h3>
                <span className="text-xs font-medium text-muted-foreground bg-muted px-2.5 py-1 rounded-md">
                  Sample Calculation
                </span>
              </div>

              {/* Example Parameters Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-border bg-muted/30 p-3">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-primary" /> Daily Availability
                  </span>
                  <p className="mt-1 font-bold text-base">2 hours (120 mins)</p>
                </div>
                <div className="rounded-xl border border-border bg-muted/30 p-3">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 text-primary" /> New Topic Learning
                  </span>
                  <p className="mt-1 font-bold text-base">90 minutes / topic</p>
                </div>
                <div className="rounded-xl border border-border bg-muted/30 p-3">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-primary" /> Revision Session
                  </span>
                  <p className="mt-1 font-bold text-base">20 minutes / pass</p>
                </div>
              </div>
            </div>

            {/* Day-by-Day Breakdown */}
            <div className="space-y-3">
              <div className="rounded-xl border border-border bg-background p-4">
                <div className="flex items-center justify-between text-sm font-semibold mb-1.5">
                  <span>Day 1 — Initial Learning</span>
                  <span className="text-primary">90 / 120 mins used</span>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Schedules <strong>Topic 1 (90 mins)</strong>. Remaining 30 mins is less than the
                  90 mins needed for Topic 2, so Topic 2 waits for Day 2 instead of being split
                  awkwardly.
                </p>
              </div>

              <div className="rounded-xl border border-border bg-background p-4">
                <div className="flex items-center justify-between text-sm font-semibold mb-1.5">
                  <span>Day 2 — Due Revision + New Learning</span>
                  <span className="text-primary">110 / 120 mins used</span>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Prioritizes <strong>Topic 1 (24h Revision — 20 mins)</strong> first, then fits{' '}
                  <strong>Topic 2 (90 mins)</strong> cleanly within your 2-hour daily limit.
                </p>
              </div>

              <div className="rounded-xl border border-border bg-background p-4">
                <div className="flex items-center justify-between text-sm font-semibold mb-1.5">
                  <span>Day 8 — Heavy Revision Stack</span>
                  <span className="text-amber-600 dark:text-amber-400">
                    Revisions Prioritized
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  When multiple due revisions stack up (e.g., 3 revisions = 60 mins), only 60 mins
                  remain. Since a 90-minute new topic cannot fit without exceeding your 2-hour cap,
                  new learning shifts to the next available slot and your target end date adjusts
                  transparently.
                </p>
              </div>
            </div>

            {/* Realistic Guardrail Callout */}
            <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-xs sm:text-sm text-muted-foreground">
              <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                <strong className="text-foreground">Realistic Scheduling Guarantee:</strong>{' '}
                Studybaazi never crams impossible workloads into a fixed deadline. If your syllabus
                and revision frequency require more total hours than your daily limit allows, the
                engine flags overloaded days and extends the completion date realistically.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}