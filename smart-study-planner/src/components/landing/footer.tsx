import Link from 'next/link';
import { BookOpenCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="text-lg font-bold tracking-tight">Studybaazi</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
              Smart Study Planner &amp; Revision Tracker helping students organize topics,
              schedule realistic learning sessions, automate spaced revisions, and track daily
              progress — completely free.
            </p>
          </div>

          {/* Product Links */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Product</h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <a href="#features" className="hover:text-foreground transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-foreground transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#for-students" className="hover:text-foreground transition-colors">
                  For Students
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-foreground transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Resources & Company (Placeholders marked for future routes) */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Resources &amp; Legal</h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                {/* Replace # with /about once route is created */}
                <a href="#about-placeholder" className="hover:text-foreground transition-colors">
                  About Us (Coming Soon)
                </a>
              </li>
              <li>
                {/* Replace # with /blog once route is created */}
                <a href="#blog-placeholder" className="hover:text-foreground transition-colors">
                  Blog (Coming Soon)
                </a>
              </li>
              <li>
                {/* Replace # with /contact once route is created */}
                <a href="#contact-placeholder" className="hover:text-foreground transition-colors">
                  Contact (Coming Soon)
                </a>
              </li>
              <li>
                {/* Replace # with /privacy once route is created */}
                <a href="#privacy-placeholder" className="hover:text-foreground transition-colors">
                  Privacy Policy (Coming Soon)
                </a>
              </li>
              <li>
                {/* Replace # with /terms once route is created */}
                <a href="#terms-placeholder" className="hover:text-foreground transition-colors">
                  Terms &amp; Conditions (Coming Soon)
                </a>
              </li>
            </ul>
          </div>

          {/* Account Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Account</h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/login" className="hover:text-foreground transition-colors">
                  Log in
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-foreground transition-colors">
                  Sign Up Free
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getUTCFullYear()} Studybaazi. All rights reserved.</p>
          <p>Built for focused learning and consistent revision.</p>
        </div>
      </div>
    </footer>
  );
}