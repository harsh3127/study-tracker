'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, PlusSquare, ListChecks, CheckSquare,
  BarChart3, User, LogOut, Menu, X, CalendarCheck2,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

const nav = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/plans/new', label: 'Create Plan', icon: PlusSquare },
  { href: '/plans', label: 'My Plans', icon: ListChecks },
  { href: '/today', label: "Today's Tasks", icon: CheckSquare },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/profile', label: 'Profile', icon: User },
];

// Only show these 5 in mobile bottom nav (Profile goes in header)
const mobileNav = nav.filter((item) => item.href !== '/profile');

function BrandLogo({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const isSm = size === 'sm';
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={cn(
          'flex items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm',
          isSm ? 'h-7 w-7' : 'h-8 w-8',
        )}
      >
        <CalendarCheck2 className={isSm ? 'h-4 w-4' : 'h-5 w-5'} />
      </div>
      <span className={cn('font-bold tracking-tight', isSm ? 'text-base' : 'text-lg')}>
        <span className="text-foreground">Study</span>
        <span className="text-primary">Baazi</span>
      </span>
    </div>
  );
}

export function AppShell({
  children, userEmail, userName,
}: {
  children: React.ReactNode;
  userEmail: string;
  userName: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  const isActive = (href: string) =>
    pathname === href || (href !== '/dashboard' && pathname.startsWith(href));

  return (
    <div className="min-h-screen bg-background">
      {/* ===== Desktop sidebar ===== */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-64 flex-col border-r bg-card">
        <div className="p-6 border-b">
          <Link href="/dashboard">
            <BrandLogo size="md" />
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                isActive(href)
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t">
          <div className="px-2 mb-2">
            <div className="text-sm font-medium truncate">{userName || 'Student'}</div>
            <div className="text-xs text-muted-foreground truncate">{userEmail}</div>
          </div>
          <Button variant="ghost" size="sm" className="w-full justify-start" onClick={logout}>
            <LogOut className="h-4 w-4 mr-2" /> Log out
          </Button>
        </div>
      </aside>

      {/* ===== Mobile top header ===== */}
      <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between border-b bg-card px-4 py-3">
        <Link href="/dashboard">
          <BrandLogo size="sm" />
        </Link>
        <div className="flex items-center gap-1">
          <Link
            href="/profile"
            className={cn(
              'p-2 rounded-md',
              isActive('/profile') ? 'text-primary' : 'text-muted-foreground',
            )}
          >
            <User className="h-5 w-5" />
          </Link>
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="p-2 rounded-md text-muted-foreground"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* ===== Mobile dropdown menu ===== */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-30 top-[57px] bg-background/95 backdrop-blur-sm">
          <nav className="p-4 space-y-1">
            {nav.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-md px-3 py-3 text-sm transition-colors',
                  isActive(href)
                    ? 'bg-primary/10 text-primary font-medium'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {label}
              </Link>
            ))}
            <div className="pt-4 mt-4 border-t">
              <div className="px-3 mb-3">
                <div className="text-sm font-medium truncate">{userName || 'Student'}</div>
                <div className="text-xs text-muted-foreground truncate">{userEmail}</div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start"
                onClick={logout}
              >
                <LogOut className="h-4 w-4 mr-2" /> Log out
              </Button>
            </div>
          </nav>
        </div>
      )}

      {/* ===== Mobile bottom nav (5 items only) ===== */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t bg-card safe-area-pb">
        <div className="grid grid-cols-5">
          {mobileNav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] transition-colors',
                isActive(href) ? 'text-primary' : 'text-muted-foreground',
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="leading-none truncate max-w-full px-1">
                {label.split(' ')[0]}
              </span>
            </Link>
          ))}
        </div>
      </nav>

      {/* ===== Main content ===== */}
      <main className="lg:pl-64">
        <div className="container max-w-5xl mx-auto px-4 pb-24 lg:pb-8 pt-4 lg:pt-6">
          {children}
        </div>
      </main>
    </div>
  );
}