import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AuthCard } from '@/components/auth/auth-card';
import { AuthLink } from '@/components/auth/auth-link';
import { RegisterForm } from '@/components/auth/register-form';

export const metadata: Metadata = {
  title: 'Create an account',
  description: 'Create a student account to book campus clinic appointments online.',
  alternates: { canonical: '/register' },
};

export default function RegisterPage() {
  return (
    <Suspense>
      <AuthCard
        title="Create your account"
        intro="For students. Clinic staff accounts are set up by the clinic."
        footer={
          <>
            Already have an account? <AuthLink to="/login">Sign in</AuthLink>
          </>
        }
      >
        <RegisterForm />
      </AuthCard>
    </Suspense>
  );
}
