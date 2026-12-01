import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border/50 bg-gradient-to-b from-primary/[0.03] via-background to-background pt-12 pb-20 md:pt-20 md:pb-28">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Content Column */}
          <div className="lg:col-span-6 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-medium text-primary">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Free Online Study Planner &amp; Revision Tracker</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-bold tracking-tight text-foreground leading-[1.12]">
              Smart Study Planner &amp; Revision Tracker for Every Student
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl">
              Create personalized study plans, organize your topics, schedule learning sessions,
              automate revisions and track your daily progress — all in one free platform.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <Link href="/signup">
                <Button size="lg" className="w-full sm:w-auto gap-2 text-base px-6">
                  Create Your Free Study Plan
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <a href="#features">
                <Button size="lg" variant="outline" className="w-full sm:w-auto text-base px-6">
                  Explore Features
                </Button>
              </a>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
                100% Free Forever
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
                Automated Spaced Revisions
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
                Daily Study Tracker
              </span>
            </div>
          </div>

          {/* Right Product Preview Column */}
          <div className="lg:col-span-6">
            <div
              className="rounded-2xl border border-border bg-card shadow-xl overflow-hidden"
              role="region"
              aria-label="Illustrative Studybaazi Dashboard Preview"
            >
              {/* Window Top Bar */}
              <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-border" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border" />
                  <span className="ml-2 text-xs font-medium text-muted-foreground">
                    Daily Study Planner — Sample Workspace
                  </span>
                </div>
                <span className="rounded bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                  Interactive Preview
                </span>
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                {/* Top Summary Stats */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-border bg-background p-3">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Daily Workload</span>
                      <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    </div>
                    <p className="mt-1.5 text-lg font-bold">2h 30m</p>
                    <p className="text-[11px] text-muted-foreground">Within 3h daily limit</p>
                  </div>

                  <div className="rounded-xl border border-border bg-background p-3">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Today&apos;s Progress</span>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    </div>
                    <p className="mt-1.5 text-lg font-bold">67%</p>
                    <div className="mt-1.5 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                      <div className="h-full w-2/3 rounded-full bg-primary" />
                    </div>
                  </div>

                  <div className="rounded-xl border border-border bg-background p-3">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Topic Mastery</span>
                      <Layers className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    </div>
                    <p className="mt-1.5 text-lg font-bold">24 / 40</p>
                    <p className="text-[11px] text-muted-foreground">60% Syllabus Covered</p>
                  </div>
                </div>

                {/* Today's Study & Revision Tasks */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Today&apos;s Study &amp; Revision Queue
                    </h2>
                    <span className="text-xs text-muted-foreground">3 Sessions</span>
                  </div>

                  <div className="divide-y divide-border rounded-xl border border-border bg-background">
                    <div className="flex items-center justify-between p-3 text-sm">
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        <div>
                          <p className="font-medium line-through text-muted-foreground">
                            Indian Polity: Fundamental Rights
                          </p>
                          <p className="text-xs text-muted-foreground">
                            New Learning • 90 mins
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        Completed
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-3 text-sm">
                      <div className="flex items-center gap-3">
                        <RefreshCw className="h-4 w-4 text-amber-600 shrink-0" />
                        <div>
                          <p className="font-medium">Organic Chemistry: Reaction Mechanisms</p>
                          <p className="text-xs text-muted-foreground">
                            Day-7 Spaced Revision • 20 mins
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                        Due Today
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-3 text-sm">
                      <div className="flex items-center gap-3">
                        <div className="h-4 w-4 rounded-full border-2 border-primary shrink-0" />
                        <div>
                          <p className="font-medium">Calculus: Definite Integration</p>
                          <p className="text-xs text-muted-foreground">
                            Day-3 Spaced Revision • 40 mins
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                        Scheduled
                      </span>
                    </div>
                  </div>
                </div>

                {/* Mini Weekly Schedule Bar */}
                <div className="rounded-xl border border-border bg-muted/30 p-3.5">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                      <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      Weekly Schedule Allocation
                    </span>
                    <span className="text-[11px] text-muted-foreground">Sun: Off-Day</span>
                  </div>
                  <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
                    {[
                      { day: 'Mon', load: '2.5h', active: false },
                      { day: 'Tue', load: '2.5h', active: true },
                      { day: 'Wed', load: '2.0h', active: false },
                      { day: 'Thu', load: '2.5h', active: false },
                      { day: 'Fri', load: '2.0h', active: false },
                      { day: 'Sat', load: '3.0h', active: false },
                      { day: 'Sun', load: 'Rest', active: false, off: true },
                    ].map((item) => (
                      <div
                        key={item.day}
                        className={`rounded-lg py-2 px-1 border ${
                          item.active
                            ? 'border-primary bg-primary text-primary-foreground font-semibold'
                            : item.off
                            ? 'border-dashed border-border bg-background/50 text-muted-foreground'
                            : 'border-border bg-background text-foreground'
                        }`}
                      >
                        <div className="text-[11px] opacity-85">{item.day}</div>
                        <div className="mt-0.5 text-xs font-medium">{item.load}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}