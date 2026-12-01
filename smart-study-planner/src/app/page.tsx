import type { Metadata } from 'next';
import { Navbar } from '@/components/landing/navbar';
import { Hero } from '@/components/landing/hero';
import { TrustSection } from '@/components/landing/trust-section';
import { ProblemSolution } from '@/components/landing/problem-solution';
import { Features } from '@/components/landing/features';
import { RevisionSystem } from '@/components/landing/revision-system';
import { SchedulingEngine } from '@/components/landing/scheduling-engine';
import { TodaysTasks } from '@/components/landing/todays-tasks';
import { AnalyticsSection } from '@/components/landing/analytics-section';
import { HowItWorks } from '@/components/landing/how-it-works';
import { Audience } from '@/components/landing/audience';
import { Comparison } from '@/components/landing/comparison';
import { FaqSection } from '@/components/landing/faq';
import { FinalCta } from '@/components/landing/final-cta';
import { Footer } from '@/components/landing/footer';

// Replace with your actual production domain or set NEXT_PUBLIC_SITE_URL in .env
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://YOUR_PRODUCTION_DOMAIN.com';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'Free Online Study Planner & Revision Tracker | Studybaazi',
  description:
    'Create a personalized study plan with Studybaazi, a free online study planner. Schedule learning sessions, automate revisions, track study hours and monitor your progress.',
  keywords: [
    'study planner',
    'free online study planner',
    'study schedule maker',
    'study tracker',
    'daily study planner',
    'spaced repetition planner',
    'revision timetable maker',
    'revision schedule generator',
    'study revision tracker',
  ],
  alternates: {
    canonical: SITE_URL,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
    },
  },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'Studybaazi',
    title: 'Free Online Study Planner & Revision Tracker | Studybaazi',
    description:
      'Create a personalized study plan with Studybaazi, a free online study planner. Schedule learning sessions, automate revisions, track study hours and monitor your progress.',
    images: [
      {
        // Ensure public/og-studybaazi.png (1200x630) is placed in your public folder
        url: `${SITE_URL}/og-studybaazi.png`,
        width: 1200,
        height: 630,
        alt: 'Studybaazi - Smart Study Planner & Revision Tracker Dashboard',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Online Study Planner & Revision Tracker | Studybaazi',
    description:
      'Create a personalized study plan with Studybaazi. Schedule learning sessions, automate revisions, and track your daily progress — completely free.',
    images: [`${SITE_URL}/og-studybaazi.png`],
  },
};

export default function HomePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'Studybaazi',
        url: SITE_URL,
        description:
          'Smart Study Planner & Revision Tracker helping students organize topics, schedule learning sessions, and automate spaced revisions.',
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: 'Studybaazi',
        publisher: {
          '@id': `${SITE_URL}/#organization`,
        },
      },
      {
        '@type': 'SoftwareApplication',
        name: 'Studybaazi',
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Web',
        url: SITE_URL,
        description:
          'A free online study planner and spaced repetition revision tracker for school students, college students, competitive exam aspirants, and self-learners.',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        featureList: [
          'Personalized Study Plans',
          'Topic Management',
          'Smart Study Scheduling Engine',
          'Configurable Spaced Repetition Revision Planning',
          'Unified Daily Tasks Dashboard',
          'Study Analytics and Calendar Heatmap',
          'Missed Task Recovery',
          'PDF Timetable Export',
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary/15 selection:text-primary overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Navbar />

      <main className="flex-1">
        <Hero />
        <TrustSection />
        <ProblemSolution />
        <Features />
        <RevisionSystem />
        <SchedulingEngine />
        <TodaysTasks />
        <AnalyticsSection />
        <HowItWorks />
        <Audience />
        <Comparison />
        <FaqSection />
        <FinalCta />
      </main>

      <Footer />
    </div>
  );
}