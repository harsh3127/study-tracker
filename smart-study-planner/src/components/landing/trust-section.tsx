import { CalendarCheck, RefreshCw, TrendingUp } from 'lucide-react';

const pillars = [
  {
    icon: CalendarCheck,
    title: 'Plan your learning',
    description:
      'Break down large syllabi into manageable subjects and topics, then generate a realistic day-by-day study schedule built around your actual available study hours.',
  },
  {
    icon: RefreshCw,
    title: 'Never miss revisions',
    description:
      'Every topic you learn automatically generates timed spaced-repetition review sessions so concepts stay fresh in long-term memory instead of fading after a week.',
  },
  {
    icon: TrendingUp,
    title: 'Track your progress',
    description:
      'Monitor daily completion rates, topic mastery, learning versus revision balance, and study consistency from a single structured dashboard.',
  },
];

export function TrustSection() {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center space-y-3 mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Everything You Need to Study Smarter
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg">
            Static to-do lists and rigid spreadsheets break down the moment life gets busy.
            Studybaazi connects topic planning, spaced revisions, and daily execution into one
            coherent system.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm transition-colors hover:border-primary/40"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mb-5">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-semibold mb-2.5">{pillar.title}</h3>
                <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}