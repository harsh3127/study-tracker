'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Mode = 'login' | 'signup' | 'reset';

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const search = useSearchParams();
  const redirectTo = search.get('redirectTo') ?? '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    const supabase = createClient();

    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push(redirectTo);
        router.refresh();
      } else if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) throw error;
        setMessage('Check your email to confirm your account.');
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/callback?next=/profile`,
        });
        if (error) throw error;
        setMessage('Password reset link sent. Check your email.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-lg border bg-card p-6 shadow-sm">
      <h1 className="text-xl font-semibold mb-1">
        {mode === 'login' && 'Welcome back'}
        {mode === 'signup' && 'Create your account'}
        {mode === 'reset' && 'Reset password'}
      </h1>
      <p className="text-sm text-muted-foreground mb-4">
        {mode === 'login' && 'Log in to continue planning.'}
        {mode === 'signup' && 'Start building smarter study plans.'}
        {mode === 'reset' && "We'll email you a reset link."}
      </p>

      <form onSubmit={onSubmit} className="space-y-3">
        {mode === 'signup' && (
          <div className="space-y-1">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
        )}
        <div className="space-y-1">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        {mode !== 'reset' && (
          <div className="space-y-1">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}
        {message && <p className="text-sm text-success">{message}</p>}

        <Button type="submit" disabled={busy} className="w-full">
          {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : mode === 'signup' ? 'Create account' : 'Send reset link'}
        </Button>
      </form>

      <div className="mt-4 text-sm text-muted-foreground text-center space-y-1">
        {mode === 'login' && (
          <>
            <div><Link href="/reset-password" className="underline">Forgot password?</Link></div>
            <div>New here? <Link href="/signup" className="underline">Create account</Link></div>
          </>
        )}
        {mode === 'signup' && <div>Have an account? <Link href="/login" className="underline">Log in</Link></div>}
        {mode === 'reset' && <div>Remembered? <Link href="/login" className="underline">Log in</Link></div>}
      </div>
    </div>
  );
}