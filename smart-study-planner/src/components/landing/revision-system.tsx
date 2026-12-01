import { CheckCircle2, Clock, Layers, RefreshCw, Sliders, Sparkles } from 'lucide-react';

const intervals = [
  { label: '1 hour', note: 'Immediate recall' },
  { label: '24 hours', note: 'Next-day lock-in' },
  { label: '3 days', note: 'Short-term reinforcement' },
  { label: '7 days', note: 'Weekly retention' },
  { label: '15 days', note: 'Mid-term consolidation' },
  { label: '30 days', note: 'Monthly review' },
  { label: '45 days', note: 'Long-term mastery' },
  { label: 'Custom intervals', note: 'Tailored to your exam' },
];

const revisionCapabilities = [
  {
    icon: RefreshCw,
    title: 'Automatic Revision Scheduling',
    text: 'The moment a topic is scheduled or marked learned, every subsequent review session is placed onto your timetable automatically.',
  },
  {
    icon: Layers,
    title: 'Topic-Specific Revision Sessions',
    text: 'Revisions are tracked per individual topic rather than vague subject blocks, ensuring no chapter is left unrevised.',
  },
  {
    icon: Clock,
    title: 'Configurable Revision Durations',
    text: 'Define how long each revision pass should take (e.g., 15, 20, or 30 minutes) so reviews fit smoothly alongside new topics.',
  },
  {
    icon: Sliders,
    title: 'Easy, Medium & Difficult Classification',
    text: 'Tag topics by difficulty to prioritize challenging concepts and trigger additional revision suggestions where needed.',
  },
  {
    icon: CheckCircle2,
    title: 'Revision History & Completion Tracking',
    text: 'Inspect every completed and upcoming revision pass for each topic so you always know your true retention depth.',
  },
  {
    icon: Sparkles,
    title: 'Additional Revision Suggestions',
    text: 'Add extra review rounds before major tests or for tough chapters without disrupting your primary study plan.',
  },
];

export function RevisionSystem() {
  return (
    <section className="py-16 md:py-24 border-y border-border/60 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Spaced Repetition Planner &amp; Revision Timetable Maker</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Never Forget What You Have Learned
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg">
            Reading a chapter once isn&apos;t enough. Studybaazi acts as an automated revision
            schedule generator and study revision tracker using configurable spaced repetition
            intervals.
          </p>
        </div>

        {/* Visual Spaced Repetition Timeline */}
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-6 border-b border-border">
            <div>
              <h3 className="text-lg font-semibold">
                Configurable Spaced Repetition Intervals
              </h3>
              <p className="text-sm text-muted-foreground">
                Select preset intervals or build your own custom revision cadence per study plan.
              </p>
            </div>
            <span className="text-xs font-medium text-primary bg-primary/10 px-3 py-1 rounded-full self-start sm:self-auto">
              Day 0: Initial Learning → Automated Reviews
            </span>
          </div>

          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {intervals.map((item, idx) => (
              <div
                key={item.label}
                className="relative flex flex-col justify-between rounded-xl border border-border bg-background p-3.5 text-center"
              >
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Pass {idx + 1}
                </span>
                <p className="my-2 text-sm sm:text-base font-bold text-primary">{item.label}</p>
                <p className="text-[11px] text-muted-foreground leading-snug">{item.note}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Capabilities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {revisionCapabilities.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.title}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-semibold text-base">{cap.title}</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{cap.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}