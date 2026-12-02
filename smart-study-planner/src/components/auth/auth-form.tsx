'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils/cn';

type Mode = 'login' | 'signup' | 'reset' | 'update';

function EyeIcon({ visible }: { visible: boolean }) {
  return visible ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
      <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" strokeLinecap="round" />
      <path d="M9.9 5.2A10.8 10.8 0 0112 5c5.2 0 9 4.5 10 7-.4 1.1-1.4 2.5-2.8 3.7M6.2 6.2C3.9 7.6 2.5 9.8 2 12c1 2.5 4.8 7 10 7 1.2 0 2.3-.2 3.3-.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function BrandIcon() {
  return (
    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-primary shadow-lg shadow-black/10 dark:bg-card dark:text-primary">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
        <path d="M3 5.5A2.5 2.5 0 015.5 3H12v17H5.5A2.5 2.5 0 013 17.5v-12z" strokeLinejoin="round" />
        <path d="M21 5.5A2.5 2.5 0 0018.5 3H12v17h6.5a2.5 2.5 0 002.5-2.5v-12z" strokeLinejoin="round" />
        <path d="M7 7h2.5M7 10h2.5M15 7h2.5M15 10h2.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function getFriendlyError(error: unknown) {
  const message = error instanceof Error ? error.message : '';

  if (/invalid login credentials/i.test(message)) {
    return 'Incorrect email or password. Please try again.';
  }
  if (/email not confirmed/i.test(message)) {
    return 'Please verify your email address before logging in.';
  }
  if (/user already registered/i.test(message)) {
    return 'An account with this email already exists. Try logging in.';
  }
  if (/password should be at least/i.test(message)) {
    return 'Your password is too short. Please choose a stronger password.';
  }
  if (/expired|invalid.*token|otp_expired|session.*missing|auth session missing/i.test(message)) {
    return 'Your password reset link is invalid or has expired. Please request a new one.';
  }
  if (/rate limit/i.test(message)) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (/network|fetch/i.test(message)) {
    return 'Unable to connect. Please check your internet connection.';
  }

  return message || 'Something went wrong. Please try again.';
}

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const search = useSearchParams();

  // Only allow safe internal redirects.
  const requestedRedirect = search.get('redirectTo') ?? '/dashboard';
  const redirectTo =
    requestedRedirect.startsWith('/') &&
    !requestedRedirect.startsWith('//') &&
    !requestedRedirect.includes('\\')
      ? requestedRedirect
      : '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sessionReady, setSessionReady] = useState(mode !== 'update');
  const [recoveryUpdated, setRecoveryUpdated] = useState(false);

  const passwordStrength = useMemo(() => {
    if (!password) return 0;
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  }, [password]);

  const strengthLabel =
    passwordStrength <= 2
      ? 'Weak'
      : passwordStrength <= 3
        ? 'Fair'
        : passwordStrength <= 4
          ? 'Good'
          : 'Strong';

  useEffect(() => {
    if (mode !== 'update') {
      setSessionReady(true);
      return;
    }

    let active = true;
    const supabase = createClient();

    const callbackError = search.get('error_description') || search.get('error');
    if (callbackError) {
      setError(getFriendlyError(new Error(callbackError)));
      setSessionReady(false);
      return;
    }

    async function verifySession() {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (!active || recoveryUpdated) return;

      if (sessionError || !session) {
        setSessionReady(false);
        setError('Your reset link is invalid, expired, or missing an active session. Please request a new reset link.');
        return;
      }

      setError(null);
      setSessionReady(true);
    }

    verifySession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active || recoveryUpdated) return;
      if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        if (session) {
          setError(null);
          setSessionReady(true);
        }
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [mode, search, recoveryUpdated]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (busy) return;

    setError(null);
    setMessage(null);

    const normalizedEmail = email.trim().toLowerCase();

    if (mode === 'signup') {
      if (!fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setError('Password must contain at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    if (mode === 'update') {
      if (!sessionReady) {
        setError('No valid recovery session found. Please request a new password reset link.');
        return;
      }
      if (password.length < 6) {
        setError('Password must contain at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setBusy(true);
    const supabase = createClient();

    try {
      if (mode === 'login') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

        if (signInError) throw signInError;

        router.replace(redirectTo);
      } else if (mode === 'signup') {
        const { error: signUpError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: { full_name: fullName.trim() },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (signUpError) throw signUpError;

        setMessage('Account created! Please check your email to verify your account.');
        setPassword('');
        setConfirmPassword('');
        setBusy(false);
      } else if (mode === 'reset') {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          normalizedEmail,
          {
            redirectTo: `${window.location.origin}/auth/callback?next=/update-password`,
          },
        );

        if (resetError) throw resetError;

        setMessage('Password reset link sent. Please check your inbox.');
        setBusy(false);
      } else {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
          throw new Error('Auth session missing');
        }

        const { error: updateError } = await supabase.auth.updateUser({
          password,
        });

        if (updateError) throw updateError;

        setRecoveryUpdated(true);
        setPassword('');
        setConfirmPassword('');
        await supabase.auth.signOut();
        setMessage('Password updated successfully. Redirecting to login...');
        router.replace('/login');
      }
    } catch (err) {
      setError(getFriendlyError(err));
      setBusy(false);
    }
  }

  const title =
    mode === 'login'
      ? 'Welcome back'
      : mode === 'signup'
        ? 'Create your account'
        : mode === 'reset'
          ? 'Reset your password'
          : 'Set a new password';

  const subtitle =
    mode === 'login'
      ? 'Sign in to continue your learning journey.'
      : mode === 'signup'
        ? 'Create an account and start planning smarter.'
        : mode === 'reset'
          ? 'Enter your email and we will send you a reset link.'
          : 'Choose a new password for your account.';

  const eyebrow =
    mode === 'login'
      ? 'WELCOME BACK'
      : mode === 'signup'
        ? 'GET STARTED'
        : mode === 'reset'
          ? 'ACCOUNT RECOVERY'
          : 'NEW PASSWORD';

  const submitLabel =
    mode === 'login'
      ? 'Sign in'
      : mode === 'signup'
        ? 'Create account'
        : mode === 'reset'
          ? 'Send reset link'
          : 'Update password';

  const showPasswordStrength = mode === 'signup' || mode === 'update';
  const showConfirmField = mode === 'signup' || mode === 'update';

  return (
    <main className="min-h-screen bg-muted/30 lg:grid lg:grid-cols-2">
      {/* Left branding panel */}
      <section className="relative hidden min-h-screen overflow-hidden bg-gradient-to-br from-primary via-primary to-primary/80 px-12 py-10 text-primary-foreground lg:flex lg:flex-col lg:justify-between xl:px-16 xl:py-12">
        <div className="absolute -right-28 -top-28 h-[30rem] w-[30rem] rounded-full bg-primary-foreground/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-28 h-[28rem] w-[28rem] rounded-full bg-primary-foreground/10 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <BrandIcon />
          <span className="text-2xl font-extrabold tracking-tight">
            Study<span className="text-primary-foreground/70">Baazi</span>
          </span>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-4 py-2 text-sm backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-success" />
            YOUR PREPARATION. YOUR PACE. YOUR SUCCESS.
          </div>

          <h2 className="text-4xl font-extrabold leading-[1.12] tracking-tight xl:text-[3.5rem]">
            Study smarter.
            <br />
            Stay consistent.
            <br />
            <span className="text-primary-foreground/80">Achieve more.</span>
          </h2>

          <p className="mt-6 max-w-md text-base leading-7 text-primary-foreground/80 xl:text-lg">
            Plan your study sessions, stay consistent with revisions, and turn
            your daily effort into measurable progress.
          </p>

          <div className="mt-10 space-y-4">
            {[
              'Plan your daily study sessions',
              'Stay on track with revision schedules',
              'Monitor your learning progress',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-foreground/20">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-3.5 w-3.5">
                    <path d="m5 12 4 4L19 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                {item}
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 border-t border-primary-foreground/15 pt-5 text-xs tracking-wide text-primary-foreground/60">
          Build better habits. Make every study session count.
        </p>
      </section>

      {/* Right authentication panel */}
      <section className="flex min-h-screen items-center justify-center bg-muted/30 px-5 py-8 sm:px-8 lg:px-10 xl:px-16">
        <div className="w-full max-w-md rounded-3xl bg-card p-0 sm:p-2 lg:max-w-lg lg:border lg:border-border/80 lg:p-10 lg:shadow-[0_24px_80px_-32px_rgba(15,23,42,0.22)]">
          {/* Mobile branding */}
          <div className="mb-8 flex items-center justify-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
                <path d="M3 5.5A2.5 2.5 0 015.5 3H12v17H5.5A2.5 2.5 0 013 17.5v-12z" strokeLinejoin="round" />
                <path d="M21 5.5A2.5 2.5 0 0018.5 3H12v17h6.5a2.5 2.5 0 002.5-2.5v-12z" strokeLinejoin="round" />
                <path d="M7 7h2.5M7 10h2.5M15 7h2.5M15 10h2.5" strokeLinecap="round" />
              </svg>
            </div>
            <span className="text-lg font-bold tracking-tight text-foreground">
              StudyBaazi
            </span>
          </div>

          <div className="mb-7">
            <p className="mb-3 text-sm font-semibold text-primary">
              {eyebrow}
            </p>

            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              {title}
            </h1>

            <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
              {subtitle}
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">
            {mode === 'signup' && (
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-sm font-medium">
                  Full name
                </Label>
                <Input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-12 rounded-xl bg-muted/40 px-4"
                />
              </div>
            )}

            {(mode === 'login' || mode === 'signup' || mode === 'reset') && (
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  Email address
                </Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 rounded-xl bg-muted/40 px-4"
                />
              </div>
            )}

            {mode !== 'reset' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-sm font-medium">
                    {mode === 'update' ? 'New password' : 'Password'}
                  </Label>

                  {mode === 'login' && (
                    <Link
                      href="/reset-password"
                      className="text-sm font-medium text-primary transition hover:text-primary/80"
                    >
                      Forgot password?
                    </Link>
                  )}
                </div>

                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    placeholder={mode === 'update' ? 'Enter new password' : 'Enter your password'}
                    required
                    minLength={mode === 'signup' || mode === 'update' ? 6 : undefined}
                    disabled={mode === 'update' && !sessionReady}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 rounded-xl bg-muted/40 px-4 pr-12"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-foreground"
                  >
                    <EyeIcon visible={showPassword} />
                  </button>
                </div>

                {showPasswordStrength && password.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((level) => (
                        <div
                          key={level}
                          className={cn(
                            'h-1 flex-1 rounded-full',
                            passwordStrength >= level
                              ? passwordStrength <= 2
                                ? 'bg-destructive'
                                : passwordStrength <= 3
                                  ? 'bg-warning'
                                  : 'bg-success'
                              : 'bg-muted',
                          )}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Password strength:{' '}
                      <span className="font-medium text-foreground">{strengthLabel}</span>
                    </p>
                  </div>
                )}
              </div>
            )}

            {showConfirmField && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-sm font-medium">
                  {mode === 'update' ? 'Confirm new password' : 'Confirm password'}
                </Label>

                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder={mode === 'update' ? 'Re-enter new password' : 'Re-enter your password'}
                    required
                    disabled={mode === 'update' && !sessionReady}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="h-12 rounded-xl bg-muted/40 px-4 pr-12"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-foreground"
                  >
                    <EyeIcon visible={showConfirmPassword} />
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                {error}
              </div>
            )}

            {message && (
              <div
                role="status"
                className="rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm leading-6 text-success"
              >
                {message}
              </div>
            )}

            <Button
              type="submit"
              disabled={busy || (mode === 'update' && !sessionReady)}
              className="h-12 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? 'Please wait…' : submitLabel}
              {!busy && (
                <span className="ml-2" aria-hidden="true">
                  →
                </span>
              )}
            </Button>
          </form>

          <div className="mt-8 text-center text-sm text-muted-foreground">
            {mode === 'login' && (
              <>
                Don&apos;t have an account?{' '}
                <Link href="/signup" className="font-semibold text-primary hover:text-primary/80">
                  Create account
                </Link>
              </>
            )}

            {mode === 'signup' && (
              <>
                Already have an account?{' '}
                <Link href="/login" className="font-semibold text-primary hover:text-primary/80">
                  Sign in
                </Link>
              </>
            )}

            {(mode === 'reset' || mode === 'update') && (
              <>
                Remember your password?{' '}
                <Link href="/login" className="font-semibold text-primary hover:text-primary/80">
                  Back to login
                </Link>
              </>
            )}
          </div>

          <p className="mt-12 text-center text-xs text-muted-foreground/70">
            © {new Date().getFullYear()} StudyBaazi. All rights reserved.
          </p>
        </div>
      </section>
    </main>
  );
}