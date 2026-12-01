import { AuthForm } from '@/components/auth/auth-form';

export default function SignupPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <AuthForm mode="signup" />
      </div>
    </main>
  );
}