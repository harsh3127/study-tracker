import { Award, Backpack, GraduationCap, Lightbulb } from 'lucide-react';

const personas = [
  {
    icon: Backpack,
    title: 'School Students',
    description:
      'Organize daily homework, unit tests, and board exam syllabi across Mathematics, Science, Languages, and Social Studies without last-minute exam stress.',
    highlights: ['Subject-wise chapter tracking', 'Pre-exam revision timetables', 'Printable PDF schedules'],
  },
  {
    icon: GraduationCap,
    title: 'College Students',
    description:
      'Balance multiple semester courses, lab assignments, and mid-term reviews with clear visibility into completed lectures and pending topics.',
    highlights: ['Multi-course study plans', 'Flexible weekly off-days', 'Session focus timer'],
  },
  {
    icon: Award,
    title: 'Competitive Exam Aspirants',
    description:
      'Manage vast, multi-subject syllabi for SSC, UPSC, Banking, Railway, and other competitive examinations where long-term retention across months is critical.',
    highlights: [
      'Long-horizon spaced repetition (up to 45+ days)',
      'High-volume topic tracking',
      'Backlog & missed task recovery',
    ],
  },
  {
    icon: Lightbulb,
    title: 'Self-Learners',
    description:
      'Master programming languages, certifications, technical books, or new skills on your own schedule alongside a full-time job or classes.',
    highlights: ['Custom daily study windows', 'Self-paced revision intervals', 'Consistency streak tracking'],
  },
];

export function Audience() {
  return (
    <section id="for-students" className="py-16 md:py-24 bg-background scroll-mt-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center space-y-3 mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Made for Every Kind of Learner
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg">
            Whether you are preparing for school finals, university semesters, competitive exams, or
            personal milestones, Studybaazi adapts to your syllabus.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {personas.map((persona) => {
            const Icon = persona.icon;
            return (
              <article
                key={persona.title}
                className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3.5 mb-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-xl font-semibold">{persona.title}</h3>
                  </div>
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-5">
                    {persona.description}
                  </p>
                </div>

                <ul className="pt-4 border-t border-border space-y-2">
                  {persona.highlights.map((item) => (
                    <li
                      key={item}
                      className="text-xs sm:text-sm font-medium text-foreground/90 flex items-center gap-2"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}