import { Suspense } from 'react';
import { AuthForm } from '@/components/auth/auth-form';

export default function UpdatePasswordPage() {
  return (
    <Suspense fallback={null}>
      <AuthForm mode="update" />
    </Suspense>
  );
}