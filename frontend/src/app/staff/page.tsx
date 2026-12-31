import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { StaffDesk } from '@/components/staff/staff-desk';
import { apiRequest } from '@/lib/api/server';
import type { AppointmentPage, ClinicSlot, Paginated } from '@/lib/api/types';
import { getViewer } from '@/lib/auth/viewer';
import { CORRELATION_HEADER } from '@/lib/correlation';

// SSR: private and changing, so it is rendered for each request and never cached.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Staff desk', robots: { index: false } };

export default async function StaffPage() {
  // Checked again here, so this data stays protected even if the proxy did not run.
  const viewer = await getViewer();
  if (!viewer) redirect('/login?callbackUrl=/staff');
  if (viewer.role !== 'staff') redirect('/access-denied');

  const correlationId = (await headers()).get(CORRELATION_HEADER) ?? undefined;
  const [appointments, slots] = await Promise.all([
    apiRequest<AppointmentPage>('/bookings?page=1', { token: viewer.accessToken, correlationId }),
    apiRequest<Paginated<ClinicSlot>>('/resources?page=1&limit=10', { correlationId }),
  ]);

  return (
    <div className="shell grid gap-8 py-10 lg:py-14">
      <h1 className="text-4xl font-bold tracking-tight">Staff desk</h1>
      <StaffDesk appointments={appointments} slots={slots} />
    </div>
  );
}
