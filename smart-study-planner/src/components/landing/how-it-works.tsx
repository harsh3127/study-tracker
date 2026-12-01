import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const steps = [
  {
    number: '01',
    title: 'Create your study plan',
    description:
      'Give your plan a clear goal—such as semester exams, board preparation, or a competitive syllabus—and set your start window.',
  },
  {
    number: '02',
    title: 'Add subjects and topics',
    description:
      'List the subjects and chapters you need to master, and mark topic difficulty levels so complex areas get proper attention.',
  },
  {
    number: '03',
    title: 'Set daily study time and learning duration',
    description:
      'Define your daily available hours, weekly rest days, and how long each first-time topic learning session takes.',
  },
  {
    number: '04',
    title: 'Configure revision intervals',
    description:
      'Choose spaced repetition intervals (such as 1h, 24h, 3d, 7d, 15d, 30d) and set your preferred revision session length.',
  },
  {
    number: '05',
    title: 'Generate your schedule and track progress',
    description:
      'Let Studybaazi build your daily timetable, follow your Today’s Tasks view, and watch your completion analytics grow.',
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="py-16 md:py-24 border-y border-border/60 bg-muted/30 scroll-mt-20"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center space-y-3 mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Create Your Personalized Study Plan in Simple Steps
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg">
            Go from an overwhelming syllabus to an actionable daily learning and revision schedule
            in minutes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {steps.map((step) => (
            <div
              key={step.number}
              className="relative flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-bold mb-4">
                {step.number}
              </span>
              <h3 className="text-base font-semibold text-foreground mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link href="/signup">
            <Button size="lg" className="gap-2 px-7">
              Start Building Your Study Plan Free
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}