import {
  BarChart3,
  BookMarked,
  CalendarClock,
  CheckSquare,
  FileDown,
  FolderKanban,
  History,
  ListChecks,
  Repeat,
  RotateCcw,
  Scale,
  Timer,
} from 'lucide-react';

const featuresList = [
  {
    icon: FolderKanban,
    title: 'Personalized Study Plans',
    description:
      'Create dedicated plans for exams, semesters, or skill tracks with custom daily hours, off-days, and target timelines.',
  },
  {
    icon: BookMarked,
    title: 'Topic Management',
    description:
      'Structure subjects into granular topics, tag difficulty levels, and set individual first-time learning durations.',
  },
  {
    icon: CalendarClock,
    title: 'Smart Study Scheduling',
    description:
      'Automatically distribute learning and revision sessions across available days without exceeding your daily capacity.',
  },
  {
    icon: Repeat,
    title: 'Automatic Revision Planning',
    description:
      'Generate spaced repetition sessions automatically whenever you schedule or complete a topic for the first time.',
  },
  {
    icon: ListChecks,
    title: 'Daily Tasks Dashboard',
    description:
      'View today’s learning sessions, due revisions, pending items, and overdue tasks across all plans in one place.',
  },
  {
    icon: CheckSquare,
    title: 'Topic Progress Tracker',
    description:
      'Track each topic from initial learning through multiple revision milestones to measure genuine syllabus readiness.',
  },
  {
    icon: BarChart3,
    title: 'Study Analytics',
    description:
      'Visualize daily study hours, completion percentages, learning-to-revision ratios, and consistency heatmaps.',
  },
  {
    icon: RotateCcw,
    title: 'Missed Task Recovery',
    description:
      'Fall behind schedule? Recover and redistribute missed or overdue study sessions cleanly without starting over.',
  },
  {
    icon: Scale,
    title: 'Smart Workload Balancer',
    description:
      'Prevent burnout with automatic overload detection that flags heavy days and shifts overflow tasks safely.',
  },
  {
    icon: FileDown,
    title: 'PDF Export',
    description:
      'Download a clean, printable PDF copy of your personalized study timetable for offline desk reference.',
  },
  {
    icon: Timer,
    title: 'Focus Timer',
    description:
      'Stay locked in during scheduled learning and revision blocks with an integrated session timer.',
  },
  {
    icon: History,
    title: 'Study History',
    description:
      'Review a complete chronological log of past study sessions, completed revisions, and actual time invested.',
  },
];

export function Features() {
  return (
    <section id="features" className="py-16 md:py-24 bg-background scroll-mt-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center space-y-3 mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Everything in One Powerful Study Planner
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg">
            Purpose-built tools to organize your syllabus, automate spaced revisions, and keep
            every study day achievable.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {featuresList.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:border-primary/40 hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}