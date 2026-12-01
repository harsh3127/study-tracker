import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function FinalCta() {
  return (
    <section className="py-16 md:py-24 border-t border-border/60 bg-gradient-to-b from-muted/40 to-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto rounded-3xl border border-primary/20 bg-card p-8 sm:p-12 md:p-16 text-center shadow-lg">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground">
            Your Goals Need More Than Just a Timetable.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Start organizing your topics, scheduling revisions and tracking your progress with
            Studybaazi. Build a smarter study routine — completely free.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link href="/signup">
              <Button size="lg" className="w-full sm:w-auto gap-2 px-8 text-base">
                Create Your Free Study Plan
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="w-full sm:w-auto px-8 text-base">
                Log in to Existing Account
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}