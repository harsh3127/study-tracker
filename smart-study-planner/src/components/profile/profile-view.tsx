'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  User, Clock, Palette, Bell, ShieldCheck, Save,
  Moon, Sun, Monitor,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useTheme } from '@/components/layout/theme-provider';
import { WEEKDAYS } from '@/components/plans/wizard-types';

// ── Explicit row types ─────────────────────────────────────────────────────
// Bypasses Supabase's `never` inference when Database type isn't in sync.
type Profile = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  timezone: string;
  preferred_study_days: number[];
  preferred_window_start: string | null;
  preferred_window_end: string | null;
  theme: string;
  onboarded_at: string | null;
  created_at: string;
  updated_at: string;
};

type Prefs = {
  user_id: string;
  default_daily_minutes: number;
  default_learning_minutes: number;
  default_revision_minutes: number;
  default_intervals: string[];
  default_off_days: number[];
  reminders_enabled: boolean;
  reminder_lead_minutes: number;
  created_at: string;
  updated_at: string;
};

const TIMEZONES = [
  'Asia/Kolkata', 'Asia/Dubai', 'Asia/Singapore', 'Asia/Tokyo',
  'Europe/London', 'Europe/Paris', 'Europe/Berlin',
  'America/New_York', 'America/Chicago', 'America/Los_Angeles',
  'Australia/Sydney', 'UTC',
];

const SECTIONS = [
  { id: 'account', label: 'Account', icon: User },
  { id: 'study', label: 'Study defaults', icon: Clock },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'reminders', label: 'Reminders', icon: Bell },
  { id: 'security', label: 'Security', icon: ShieldCheck },
] as const;

export function ProfileView({
  email, profile, preferences,
}: {
  email: string;
  profile: Profile;
  preferences: Prefs;
}) {
  const [section, setSection] = useState<typeof SECTIONS[number]['id']>('account');

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="text-2xl font-semibold">Profile & settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your account, timezone, and study defaults.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-[200px_1fr]">
        <nav className="md:sticky md:top-4 self-start flex md:flex-col gap-1 overflow-x-auto no-scrollbar">
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setSection(id)}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-md text-sm whitespace-nowrap transition-colors',
                section === id
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground',
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </nav>

        <div>
          {section === 'account' && <AccountSection email={email} profile={profile} />}
          {section === 'study' && <StudySection prefs={preferences} profile={profile} />}
          {section === 'appearance' && <AppearanceSection profile={profile} />}
          {section === 'reminders' && <RemindersSection prefs={preferences} />}
          {section === 'security' && <SecuritySection email={email} />}
        </div>
      </div>
    </div>
  );
}

function AccountSection({ email, profile }: { email: string; profile: Profile }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.full_name ?? '');
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const supabase = createClient();
    // Cast to any only on the write call.
    const { error } = await (supabase as any)
      .from('profiles')
      .update({ full_name: fullName.trim() })
      .eq('id', profile.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success('Name updated');
    router.refresh();
  }

  return (
    <Section title="Account" description="Your basic profile information.">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" value={email} disabled />
        <p className="text-xs text-muted-foreground">
          Email changes are not supported in-app yet.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="fullName">Full name</Label>
        <Input
          id="fullName"
          value={fullName}
          onChange={e => setFullName(e.target.value)}
          maxLength={80}
        />
      </div>
      <SaveButton onClick={save} saving={saving} />
    </Section>
  );
}

function StudySection({ prefs, profile }: { prefs: Prefs; profile: Profile }) {
  const router = useRouter();
  const [daily, setDaily] = useState(prefs.default_daily_minutes);
  const [learning, setLearning] = useState(prefs.default_learning_minutes);
  const [revision, setRevision] = useState(prefs.default_revision_minutes);
  const [timezone, setTimezone] = useState(profile.timezone);
  const [offDays, setOffDays] = useState<number[]>(prefs.default_off_days);
  const [saving, setSaving] = useState(false);

  function toggleOffDay(iso: number) {
    setOffDays(prev =>
      prev.includes(iso) ? prev.filter(d => d !== iso) : [...prev, iso].sort(),
    );
  }

  async function save() {
    setSaving(true);
    const supabase = createClient();
    // Cast to any on both writes.
    const [prefsRes, profileRes] = await Promise.all([
      (supabase as any).from('user_study_preferences').update({
        default_daily_minutes: daily,
        default_learning_minutes: learning,
        default_revision_minutes: revision,
        default_off_days: offDays,
      }).eq('user_id', prefs.user_id),
      (supabase as any).from('profiles').update({ timezone }).eq('id', profile.id),
    ]);
    setSaving(false);
    if (prefsRes.error) return toast.error(prefsRes.error.message);
    if (profileRes.error) return toast.error(profileRes.error.message);
    toast.success('Study defaults updated');
    router.refresh();
  }

  return (
    <Section
      title="Study defaults"
      description="These values pre-fill when you create a new plan."
    >
      <div className="space-y-2">
        <Label htmlFor="tz">Timezone</Label>
        <select
          id="tz"
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          value={timezone}
          onChange={e => setTimezone(e.target.value)}
        >
          {TIMEZONES.map(tz => <option key={tz} value={tz}>{tz}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <NumberField label="Daily (min)" value={daily} onChange={setDaily} min={15} max={1440} />
        <NumberField label="Learning (min)" value={learning} onChange={setLearning} min={5} max={1440} />
        <NumberField label="Revision (min)" value={revision} onChange={setRevision} min={5} max={480} />
      </div>

      <div className="space-y-2">
        <Label>Default weekly off-days</Label>
        <div className="flex flex-wrap gap-2">
          {WEEKDAYS.map(d => {
            const on = offDays.includes(d.iso);
            return (
              <button
                key={d.iso}
                type="button"
                onClick={() => toggleOffDay(d.iso)}
                className={cn(
                  'w-12 h-8 text-xs rounded-md border transition-colors',
                  on
                    ? 'bg-destructive/10 text-destructive border-destructive/40'
                    : 'bg-background hover:bg-accent',
                )}
              >
                {d.short}
              </button>
            );
          })}
        </div>
      </div>

      <SaveButton onClick={save} saving={saving} />
    </Section>
  );
}

function AppearanceSection({ profile }: { profile: Profile }) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [saving, setSaving] = useState(false);

  async function saveTheme(next: 'light' | 'dark' | 'system') {
    setTheme(next);
    setSaving(true);
    const supabase = createClient();
    // Cast to any on the write call.
    const { error } = await (supabase as any)
      .from('profiles')
      .update({ theme: next })
      .eq('id', profile.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(`Theme: ${next}`);
    router.refresh();
  }

  const options = [
    { id: 'light' as const, label: 'Light', icon: Sun },
    { id: 'dark' as const, label: 'Dark', icon: Moon },
    { id: 'system' as const, label: 'System', icon: Monitor },
  ];

  return (
    <Section title="Appearance" description="Choose how the app looks.">
      <div className="grid grid-cols-3 gap-3">
        {options.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => saveTheme(id)}
            disabled={saving}
            className={cn(
              'flex flex-col items-center gap-2 rounded-lg border p-4 transition-colors',
              theme === id
                ? 'border-primary bg-primary/5'
                : 'hover:bg-accent',
            )}
          >
            <Icon className={cn('h-5 w-5', theme === id ? 'text-primary' : 'text-muted-foreground')} />
            <span className="text-sm font-medium">{label}</span>
          </button>
        ))}
      </div>
    </Section>
  );
}

function RemindersSection({ prefs }: { prefs: Prefs }) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(prefs.reminders_enabled);
  const [lead, setLead] = useState(prefs.reminder_lead_minutes);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const supabase = createClient();
    // Cast to any on the write call.
    const { error } = await (supabase as any)
      .from('user_study_preferences')
      .update({
        reminders_enabled: enabled,
        reminder_lead_minutes: lead,
      })
      .eq('user_id', prefs.user_id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success('Reminder settings saved');
    router.refresh();
  }

  async function requestPermission() {
    if (typeof Notification === 'undefined') {
      return toast.error('Notifications not supported in this browser');
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      toast.success('Notifications enabled');
    } else {
      toast.error('Permission denied');
    }
  }

  return (
    <Section
      title="Reminders"
      description="Get reminded before scheduled study sessions."
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-medium">Enable reminders</div>
          <div className="text-xs text-muted-foreground">
            Browser notifications before each session
          </div>
        </div>
        <button
          onClick={() => setEnabled(v => !v)}
          className={cn(
            'relative h-6 w-11 rounded-full transition-colors',
            enabled ? 'bg-primary' : 'bg-muted',
          )}
        >
          <span
            className={cn(
              'absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform',
              enabled ? 'translate-x-5' : 'translate-x-0.5',
            )}
          />
        </button>
      </div>

      <div className="space-y-2">
        <Label>Remind me this many minutes before</Label>
        <Input
          type="number"
          min={0}
          max={240}
          step={5}
          value={lead}
          onChange={e => setLead(+e.target.value || 0)}
          className="w-32"
        />
      </div>

      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={requestPermission}>
          <Bell className="h-3.5 w-3.5 mr-1.5" />
          Grant permission
        </Button>
      </div>

      <SaveButton onClick={save} saving={saving} />
    </Section>
  );
}

function SecuritySection({ email }: { email: string }) {
  const [sending, setSending] = useState(false);

  async function sendReset() {
    setSending(true);
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/profile`,
    });
    setSending(false);
    if (error) return toast.error(error.message);
    toast.success('Reset email sent — check your inbox');
  }

  async function signOutEverywhere() {
    const supabase = createClient();
    await supabase.auth.signOut({ scope: 'global' });
    window.location.href = '/login';
  }

  return (
    <Section title="Security" description="Password and sessions.">
      <div className="space-y-2">
        <Label>Password</Label>
        <Button variant="outline" onClick={sendReset} disabled={sending}>
          {sending ? 'Sending…' : 'Send password reset email'}
        </Button>
      </div>

      <div className="space-y-2">
        <Label>Sessions</Label>
        <Button variant="outline" onClick={signOutEverywhere}>
          Sign out of all devices
        </Button>
      </div>
    </Section>
  );
}

function Section({
  title, description, children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border bg-card p-5 space-y-4">
      <div>
        <h2 className="font-semibold">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </div>
  );
}

function NumberField({
  label, value, onChange, min, max,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
}) {
  return (
    <div className="space-y-1">
      <Label className="text-xs">{label}</Label>
      <Input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={e => onChange(Math.max(min, Math.min(max, +e.target.value || min)))}
        className="h-9"
      />
    </div>
  );
}

function SaveButton({ onClick, saving }: { onClick: () => void; saving: boolean }) {
  return (
    <div className="pt-2 border-t">
      <Button onClick={onClick} disabled={saving}>
        <Save className="h-4 w-4 mr-1.5" />
        {saving ? 'Saving…' : 'Save changes'}
      </Button>
    </div>
  );
}