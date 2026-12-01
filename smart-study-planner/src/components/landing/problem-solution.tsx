import { AlertCircle, CheckCircle2 } from 'lucide-react';

const problems = [
  {
    title: 'Unorganized study schedules',
    detail: 'Scattered notes, paper timetables, and random daily decisions waste mental energy.',
  },
  {
    title: 'Forgotten revision dates',
    detail: 'Learning new chapters without scheduled reviews leads to rapid forgetting before exams.',
  },
  {
    title: 'Unrealistic daily targets',
    detail: 'Cramming 8 hours of tasks into a 3-hour window guarantees burnout and frustration.',
  },
  {
    title: 'Difficulty managing multiple subjects',
    detail: 'Balancing school coursework, competitive exam prep, and skill learning creates conflicts.',
  },
  {
    title: 'No visibility into completed topics',
    detail: 'Without clear topic tracking, you never truly know how much syllabus is genuinely mastered.',
  },
  {
    title: 'Missed sessions and accumulated backlog',
    detail: 'One sick day or exam week ruins a static timetable, leaving unmanageable overdue piles.',
  },
];

const solutions = [
  {
    title: 'Structured multi-plan organization',
    detail: 'Keep every subject, chapter, and study plan cleanly organized in one central workspace.',
  },
  {
    title: 'Automated spaced repetition calendar',
    detail: 'Revisions are calculated and placed onto your calendar automatically after first learning.',
  },
  {
    title: 'Capacity-aware daily scheduling',
    detail: 'Tasks are distributed strictly within your configured daily study hours and max limits.',
  },
  {
    title: 'Unified daily task dashboard',
    detail: 'See learning and revision tasks across all your active study plans in one daily list.',
  },
  {
    title: 'Granular topic & revision status',
    detail: 'Track first-time completion, revision cycles, and difficulty tags for every single topic.',
  },
  {
    title: 'Built-in missed task recovery',
    detail: 'Reschedule overdue sessions cleanly without manually rewriting your entire timetable.',
  },
];

export function ProblemSolution() {
  return (
    <section className="py-16 md:py-24 border-y border-border/60 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Stop Making Study Timetables That You Never Follow
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg">
            Most study plans fail not from a lack of willpower, but because static schedules ignore
            cognitive forgetting curves and real-world time limits.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Problem Column */}
          <div className="rounded-2xl border border-destructive/20 bg-card p-6 sm:p-8 shadow-sm">
            <div className="inline-flex items-center gap-2 rounded-full bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive mb-6">
              <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Why Traditional Timetables Fail</span>
            </div>
            <ul className="space-y-4">
              {problems.map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <AlertCircle
                    className="h-5 w-5 text-destructive/80 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-semibold text-foreground text-sm sm:text-base">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-0.5">{item.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Solution Column */}
          <div className="rounded-2xl border border-primary/30 bg-card p-6 sm:p-8 shadow-sm">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-6">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>How Studybaazi Solves It</span>
            </div>
            <ul className="space-y-4">
              {solutions.map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <CheckCircle2
                    className="h-5 w-5 text-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-semibold text-foreground text-sm sm:text-base">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-0.5">{item.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}