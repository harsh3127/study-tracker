import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  FolderKanban,
  RefreshCw,
} from 'lucide-react';

const sampleTasks = [
  {
    id: 't1',
    title: 'Modern History: Non-Cooperation Movement',
    plan: 'General Studies Plan',
    type: 'Learning',
    duration: '60 mins',
    status: 'Completed',
  },
  {
    id: 't2',
    title: 'Data Structures: Binary Search Trees',
    plan: 'CS Semester Finals',
    type: 'Revision (Day 7)',
    duration: '25 mins',
    status: 'Completed',
  },
  {
    id: 't3',
    title: 'Quantitative Aptitude: Percentage & Ratios',
    plan: 'Exam Prep Plan',
    type: 'Revision (Day 3)',
    duration: '20 mins',
    status: 'Pending',
  },
  {
    id: 't4',
    title: 'Macroeconomics: Monetary Policy Tools',
    plan: 'General Studies Plan',
    type: 'Learning',
    duration: '60 mins',
    status: 'Pending',
  },
  {
    id: 't5',
    title: 'Linear Algebra: Eigenvalues',
    plan: 'CS Semester Finals',
    type: 'Revision (Day 15)',
    duration: '20 mins',
    status: 'Overdue',
  },
];

export function TodaysTasks() {
  return (
    <section className="py-16 md:py-24 border-y border-border/60 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Know Exactly What to Study Today
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg">
            Stop wasting 20 minutes every morning deciding what to open. Your unified daily
            dashboard combines learning tasks, due revisions, and overdue items across all active
            study plans.
          </p>
        </div>

        <div className="max-w-4xl mx-auto rounded-2xl border border-border bg-card shadow-lg overflow-hidden">
          {/* Header Metrics */}
          <div className="border-b border-border bg-muted/30 p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div>
                <span className="text-xs font-medium uppercase tracking-wider text-primary">
                  Illustrative Daily Dashboard
                </span>
                <h3 className="text-xl font-bold mt-0.5">Today&apos;s Unified Study Queue</h3>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground bg-background border border-border rounded-lg px-3 py-2">
                <FolderKanban className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>Aggregated from 3 Active Plans</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="rounded-xl border border-border bg-background p-3">
                <span className="text-xs text-muted-foreground">Total Study Time</span>
                <p className="text-lg font-bold mt-0.5">3h 05m</p>
              </div>
              <div className="rounded-xl border border-border bg-background p-3">
                <span className="text-xs text-muted-foreground">Completed</span>
                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  2 Tasks
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background p-3">
                <span className="text-xs text-muted-foreground">Pending</span>
                <p className="text-lg font-bold mt-0.5">2 Tasks</p>
              </div>
              <div className="rounded-xl border border-border bg-background p-3">
                <span className="text-xs text-muted-foreground">Overdue</span>
                <p className="text-lg font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                  1 Task
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1 rounded-xl border border-border bg-background p-3">
                <span className="text-xs text-muted-foreground">Daily Progress</span>
                <p className="text-lg font-bold text-primary mt-0.5">46%</p>
              </div>
            </div>
          </div>

          {/* Task Rows */}
          <div className="divide-y divide-border">
            {sampleTasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:px-6 hover:bg-muted/20 transition-colors"
              >
                <div className="flex items-start gap-3.5">
                  {task.status === 'Completed' ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : task.status === 'Overdue' ? (
                    <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                  ) : (
                    <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/40 shrink-0 mt-0.5" />
                  )}

                  <div>
                    <p
                      className={`font-medium text-sm sm:text-base ${
                        task.status === 'Completed' ? 'line-through text-muted-foreground' : ''
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1 font-medium text-foreground/80">
                        {task.type.startsWith('Revision') ? (
                          <RefreshCw className="h-3 w-3 text-primary" />
                        ) : (
                          <BookOpen className="h-3 w-3 text-primary" />
                        )}
                        {task.type}
                      </span>
                      <span>•</span>
                      <span>{task.plan}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {task.duration}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="self-start sm:self-center">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      task.status === 'Completed'
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                        : task.status === 'Overdue'
                        ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                        : 'bg-primary/10 text-primary'
                    }`}
                  >
                    {task.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}