import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Dashboard } from '@/components/appointments/dashboard';
import { ListSkeleton } from '@/components/ui/states';

export const metadata: Metadata = {
  title: 'My appointments',
  description: 'Book a clinic slot and follow the status of your appointments.',
  robots: { index: false },
};

/** Static frame around a Client Component. No personal data is rendered on the server. */
export default function DashboardPage() {
  return (
    <div className="shell grid gap-8 py-10 lg:py-14">
      <h1 className="text-4xl font-bold tracking-tight">My appointments</h1>
      <Suspense fallback={<ListSkeleton label="Loading your appointments" />}>
        <Dashboard />
      </Suspense>
    </div>
  );
}
