import { Check, Minus } from 'lucide-react';

const comparisonRows = [
  {
    feature: 'Personalized Scheduling',
    manual: 'Fixed static rows that ignore topic duration',
    studybaazi: 'Dynamic schedule tailored to your daily hours and off-days',
  },
  {
    feature: 'Configurable Revision Intervals',
    manual: 'Manual guesswork or forgotten follow-ups',
    studybaazi: 'Automated spaced repetition (1h, 24h, 3d, 7d, 15d, 30d, 45d, custom)',
  },
  {
    feature: 'Daily Workload Management',
    manual: 'Easy to overbook impossible daily hours',
    studybaazi: 'Detects overloaded days and respects daily capacity caps',
  },
  {
    feature: 'Unified Task Dashboard',
    manual: 'Scattered across notebooks, sticky notes, and spreadsheets',
    studybaazi: 'Single daily queue combining all active study plans',
  },
  {
    feature: 'Topic-Wise Progress Tracking',
    manual: 'Manual tick marks with no revision depth visibility',
    studybaazi: 'Tracks initial learning, revision passes, and difficulty tags',
  },
  {
    feature: 'Missed Task Recovery',
    manual: 'Requires erasing and rewriting the entire schedule',
    studybaazi: 'Clean rescheduling for overdue learning and revision tasks',
  },
  {
    feature: 'Study Analytics & Heatmaps',
    manual: 'None without building complex formulas',
    studybaazi: 'Built-in streaks, completion rates, and estimated vs. actual hours',
  },
  {
    feature: 'PDF Export',
    manual: 'Manual formatting required before printing',
    studybaazi: 'One-click clean PDF timetable export',
  },
  {
    feature: 'Access & Pricing',
    manual: 'Free paper, high ongoing maintenance effort',
    studybaazi: 'Completely free online access with zero paywalls',
  },
];

export function Comparison() {
  return (
    <section className="py-16 md:py-24 border-y border-border/60 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            More Than Just Another Study Timetable
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg">
            See how an intelligent study planner and revision tracker compares to traditional
            manual paper or spreadsheet timetables.
          </p>
        </div>

        <div className="max-w-5xl mx-auto rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="py-4 px-5 text-sm font-semibold text-foreground w-1/4">
                    Capability
                  </th>
                  <th className="py-4 px-5 text-sm font-semibold text-muted-foreground w-[35%]">
                    Traditional Manual Timetables
                  </th>
                  <th className="py-4 px-5 text-sm font-semibold text-primary w-[40%]">
                    Studybaazi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {comparisonRows.map((row) => (
                  <tr key={row.feature} className="hover:bg-muted/20 transition-colors">
                    <td className="py-4 px-5 font-medium text-foreground">{row.feature}</td>
                    <td className="py-4 px-5 text-muted-foreground">
                      <div className="flex items-start gap-2">
                        <Minus
                          className="h-4 w-4 text-muted-foreground/70 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{row.manual}</span>
                      </div>
                    </td>
                    <td className="py-4 px-5 text-foreground font-medium">
                      <div className="flex items-start gap-2">
                        <Check
                          className="h-4 w-4 text-primary shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{row.studybaazi}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}