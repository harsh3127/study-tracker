import { BarChart2, Flame, PieChart, Target } from 'lucide-react';

const weeklyHours = [
  { day: 'Mon', est: 2.5, act: 2.5 },
  { day: 'Tue', est: 2.5, act: 2.2 },
  { day: 'Wed', est: 2.0, act: 2.0 },
  { day: 'Thu', est: 2.5, act: 2.7 },
  { day: 'Fri', est: 2.0, act: 1.8 },
  { day: 'Sat', est: 3.0, act: 3.0 },
  { day: 'Sun', est: 0.0, act: 0.5 },
];

// Deterministic 28-day intensity array (0 = rest, 1-4 = intensity)
const heatmapLevels = [
  2, 3, 2, 4, 3, 1, 0,
  3, 3, 4, 2, 3, 4, 0,
  1, 3, 3, 4, 3, 2, 1,
  3, 4, 3, 4, 3, 4, 2,
];

export function AnalyticsSection() {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            See Your Progress. Improve Every Day.
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg">
            Turn daily study effort into clear, actionable insights. Monitor syllabus completion,
            revision consistency, and estimated versus actual study hours.
          </p>
        </div>

        {/* Top KPI Cards (Illustrative Sample Data) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Overall Study Completion</span>
              <Target className="h-4 w-4 text-primary" aria-hidden="true" />
            </div>
            <p className="text-2xl font-bold mt-2">68%</p>
            <p className="text-xs text-muted-foreground mt-1">34 of 50 topics learned</p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Revision Completion Rate</span>
              <PieChart className="h-4 w-4 text-primary" aria-hidden="true" />
            </div>
            <p className="text-2xl font-bold mt-2">91%</p>
            <p className="text-xs text-muted-foreground mt-1">82 of 90 due reviews done</p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Weekly Study Hours</span>
              <BarChart2 className="h-4 w-4 text-primary" aria-hidden="true" />
            </div>
            <p className="text-2xl font-bold mt-2">14.7 hrs</p>
            <p className="text-xs text-muted-foreground mt-1">Est. 14.5 hrs • +0.2h variance</p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Active Study Streak</span>
              <Flame className="h-4 w-4 text-amber-500" aria-hidden="true" />
            </div>
            <p className="text-2xl font-bold mt-2">12 Days</p>
            <p className="text-xs text-muted-foreground mt-1">Consistent daily check-ins</p>
          </div>
        </div>

        {/* Middle & Bottom Analytics Visuals */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Estimated vs Actual Study Time Bar Chart */}
          <div className="lg:col-span-6 rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-semibold text-base">
                  Estimated vs. Actual Study Hours
                </h3>
                <span className="text-[11px] text-muted-foreground">Sample Weekly Report</span>
              </div>
              <p className="text-xs text-muted-foreground mb-6">
                Compare planned daily duration against actual tracked study sessions.
              </p>
            </div>

            <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4 border-b border-border pb-3">
              {weeklyHours.map((item) => {
                const estHeight = Math.round((item.est / 3.2) * 100);
                const actHeight = Math.round((item.act / 3.2) * 100);
                return (
                  <div key={item.day} className="flex flex-col items-center h-full justify-end">
                    <div className="flex items-end gap-1 h-32 w-full justify-center">
                      <div
                        className="w-2.5 sm:w-3 rounded-t bg-muted-foreground/30"
                        style={{ height: `${estHeight}%` }}
                        title={`Estimated: ${item.est}h`}
                      />
                      <div
                        className="w-2.5 sm:w-3 rounded-t bg-primary"
                        style={{ height: `${actHeight}%` }}
                        title={`Actual: ${item.act}h`}
                      />
                    </div>
                    <span className="mt-2 text-xs font-medium text-muted-foreground">
                      {item.day}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-5 mt-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-muted-foreground/30" />
                Estimated Time
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-primary" />
                Actual Logged Time
              </span>
            </div>
          </div>

          {/* Topic-Wise Progress & Learning vs Revision */}
          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-base">
                  Topic-Wise &amp; Learning vs. Revision Split
                </h3>
                <span className="text-[11px] text-muted-foreground">Illustrative Breakdown</span>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-medium mb-1.5">
                    <span>First-Time Learning Sessions</span>
                    <span>72% Completed</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                    <div className="h-full w-[72%] rounded-full bg-primary" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium mb-1.5">
                    <span>Spaced Repetition Revisions</span>
                    <span>91% Completed</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                    <div className="h-full w-[91%] rounded-full bg-emerald-600" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium mb-1.5">
                    <span>Mathematics &amp; Aptitude Topics</span>
                    <span>16 / 20 Topics</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                    <div className="h-full w-[80%] rounded-full bg-primary/80" />
                  </div>
                </div>
              </div>
            </div>

            {/* Study Consistency Calendar Heatmap */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-base">4-Week Study Consistency Heatmap</h3>
                <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <span>Less</span>
                  <span className="h-2.5 w-2.5 rounded-sm bg-muted" />
                  <span className="h-2.5 w-2.5 rounded-sm bg-primary/30" />
                  <span className="h-2.5 w-2.5 rounded-sm bg-primary/60" />
                  <span className="h-2.5 w-2.5 rounded-sm bg-primary" />
                  <span>More</span>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-2">
                {heatmapLevels.map((level, index) => {
                  const bgClass =
                    level === 0
                      ? 'bg-muted'
                      : level === 1
                      ? 'bg-primary/25'
                      : level === 2
                      ? 'bg-primary/50'
                      : level === 3
                      ? 'bg-primary/75'
                      : 'bg-primary';
                  return (
                    <div
                      key={index}
                      className={`h-6 rounded-md ${bgClass}`}
                      title={`Day ${index + 1}: Activity level ${level}`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}