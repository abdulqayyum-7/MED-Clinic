import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AuthCard } from '@/components/auth/auth-card';
import { AuthLink } from '@/components/auth/auth-link';
import { LoginForm } from '@/components/auth/login-form';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to MED Clinic to book and manage your campus health appointments.',
  alternates: { canonical: '/login' },
};

export default function LoginPage() {
  return (
    <Suspense>
      <AuthCard
        title="Sign in"
        intro="Use your clinic account to book and manage appointments."
        footer={
          <>
            New here? <AuthLink to="/register">Create a student account</AuthLink>
          </>
        }
      >
        <LoginForm />
      </AuthCard>
    </Suspense>
  );
}
