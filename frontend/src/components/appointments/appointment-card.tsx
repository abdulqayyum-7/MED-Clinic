'use client';

import { MapPin } from 'lucide-react';
import { useState } from 'react';
import { SlotTime } from '@/components/slots/slot-time';
import { Button } from '@/components/ui/button';
import { cn } from '@/components/ui/cn';
import { ConfirmDialog } from '@/components/ui/dialog';
import { errorMessage } from '@/lib/api/error';
import type { Appointment } from '@/lib/api/types';
import { formatLongDate, formatTime } from '@/lib/format';
import { useCancelAppointment } from '@/lib/queries/appointments';

import { StatusBadge } from './status-badge';

export function AppointmentCard({ appointment, canCancel }: { appointment: Appointment; canCancel: boolean }) {
  const [isConfirming, setIsConfirming] = useState(false);
  const cancellation = useCancelAppointment();
  const { resource: slot } = appointment;

  const close = () => {
    setIsConfirming(false);
    cancellation.reset();
  };

  return (
    <article
      aria-label={`${slot.title}, ${formatLongDate(slot.startsAt)}`}
      aria-busy={appointment.isSending}
      className={cn('panel grid gap-4 p-4 sm:grid-cols-[7rem_1fr] sm:p-5', appointment.isSending && 'opacity-75')}
    >
      <SlotTime slot={slot} />
      <div className="grid gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-pine-700">{formatLongDate(slot.startsAt)}</p>
            <h3 className="text-lg font-bold">{slot.title}</h3>
            <p>{slot.clinician}</p>
          </div>
          <StatusBadge appointment={appointment} />
        </div>
        <p className="flex items-center gap-1.5 text-sm text-muted">
          <MapPin aria-hidden className="size-4 shrink-0" /> {slot.location}
        </p>
        <p className="text-sm break-words">
          <span className="text-muted">Your reason: </span>
          {appointment.reason}
        </p>
        {canCancel && (
          <Button variant="secondary" size="sm" className="justify-self-start" onClick={() => setIsConfirming(true)}>
            Cancel appointment
          </Button>
        )}
      </div>
      {isConfirming && (
        <ConfirmDialog
          title="Cancel this appointment?"
          confirmLabel="Cancel appointment"
          dismissLabel="Keep it"
          isPending={cancellation.isPending}
          error={cancellation.error ? errorMessage(cancellation.error) : undefined}
          onConfirm={() => cancellation.mutate(appointment.id, { onSuccess: close })}
          onClose={close}
        >
          {slot.title} on {formatLongDate(slot.startsAt)} at {formatTime(slot.startsAt)}. Your place will be
          offered to other students straight away.
        </ConfirmDialog>
      )}
    </article>
  );
}
