import Link from 'next/link';
import { Button } from '@/components/ui/button';

// Force this page to render on the server at request time, not at build time.
export const dynamic = 'force-static';
export default function Home() {
  return (
    <main className="min-h-screen flex flex-col">
      <header className="container flex items-center justify-between py-6">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary" />
          <span className="font-semibold">Smart Study Planner</span>
        </div>
        <nav className="flex items-center gap-3">
          <Link href="/login"><Button variant="ghost">Log in</Button></Link>
          <Link href="/signup"><Button>Get started</Button></Link>
        </nav>
      </header>

      <section className="flex-1 container flex flex-col items-center justify-center text-center gap-6 py-16">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight max-w-2xl">
          Plan smarter. Revise on time. Learn everything.
        </h1>
        <p className="text-lg text-muted-foreground max-w-xl">
          A complete study planning system that schedules learning, spaced
          revisions, and shows every task in one unified dashboard.
        </p>
        <div className="flex gap-3">
          <Link href="/signup"><Button size="lg">Create your plan</Button></Link>
          <Link href="/login"><Button size="lg" variant="outline">Log in</Button></Link>
        </div>
      </section>
    </main>
  );
}