'use client';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { EmptyState, ListSkeleton } from '@/components/ui/states';
import { errorMessage } from '@/lib/api/error';
import type { Appointment } from '@/lib/api/types';
import { hasStarted } from '@/lib/format';
import { useMyAppointments } from '@/lib/queries/appointments';
import { AppointmentCard } from './appointment-card';

const isUpcoming = ({ status, resource }: Appointment) =>
  (status === 'pending' || status === 'confirmed') && !hasStarted(resource);

const byStart = (a: Appointment, b: Appointment) => Date.parse(a.resource.startsAt) - Date.parse(b.resource.startsAt);

export function AppointmentList() {
  const { data, isPending, isError, error, refetch, isFetching } = useMyAppointments();

  if (isPending) return <ListSkeleton label="Loading your appointments" />;
  if (isError && !data) {
    return (
      <div className="grid justify-items-start gap-3">
        <Alert tone="error" title="Your appointments could not be loaded" className="w-full">
          {errorMessage(error)}
        </Alert>
        <Button variant="secondary" isPending={isFetching} onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const upcoming = data.filter(isUpcoming).sort(byStart);
  const past = data.filter((appointment) => !isUpcoming(appointment));

  return (
    <div className="grid gap-10">
      <section aria-labelledby="upcoming" className="grid gap-3">
        <h2 id="upcoming" className="text-2xl font-bold">
          Upcoming
        </h2>
        {upcoming.length === 0 ? (
          <EmptyState title="Nothing booked yet">
            Choose an open slot in the booking form and your request will appear here.
          </EmptyState>
        ) : (
          <ul className="grid gap-3">
            {upcoming.map((appointment) => (
              <li key={appointment.id}>
                <AppointmentCard appointment={appointment} canCancel={!appointment.isSending} />
              </li>
            ))}
          </ul>
        )}
      </section>
      {past.length > 0 && (
        <section aria-labelledby="history" className="grid gap-3">
          <h2 id="history" className="text-2xl font-bold">
            Past and cancelled
          </h2>
          <ul className="grid gap-3">
            {past.map((appointment) => (
              <li key={appointment.id}>
                <AppointmentCard appointment={appointment} canCancel={false} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
