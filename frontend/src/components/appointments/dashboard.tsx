'use client';

import { useSearchParams } from 'next/navigation';
import { Alert } from '@/components/ui/alert';
import { cn } from '@/components/ui/cn';
import { errorMessage } from '@/lib/api/error';
import { useSlot } from '@/lib/queries/slots';
import { AppointmentList } from './appointment-list';
import { BookingForm } from './booking-form';

/** A slot chosen on its own page arrives as ?slot=<id> and is filled in for the student. */
export function Dashboard() {
  const slotId = useSearchParams().get('slot');
  const { data: slot, isLoading, error } = useSlot(slotId);

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:items-start">
      <div className={cn('grid gap-3 lg:order-2', !slotId && 'order-2')}>
        {error && <Alert tone="error">{errorMessage(error)}</Alert>}
        {isLoading ? (
          <div role="status" className="panel h-96 animate-pulse">
            <span className="sr-only">Loading the slot you chose</span>
          </div>
        ) : (
          <BookingForm key={slot?.id} initialSlot={slot} />
        )}
      </div>
      <AppointmentList />
    </div>
  );
}
