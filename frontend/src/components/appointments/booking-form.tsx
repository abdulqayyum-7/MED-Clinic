'use client';

import { type FormEvent, useRef, useState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { controlStyles, Field } from '@/components/ui/field';
import { ApiError, errorMessage } from '@/lib/api/error';
import type { ClinicSlot } from '@/lib/api/types';
import { formatShortDate, formatTime } from '@/lib/format';
import { useCreateAppointment } from '@/lib/queries/appointments';
import { SlotPicker } from './slot-picker';

const MIN_REASON = 5;
const MAX_REASON = 500;

interface Errors {
  slot?: string;
  reason?: string;
}

function validate(slot: ClinicSlot | null, reason: string): Errors {
  const errors: Errors = {};
  if (!slot) errors.slot = 'Choose a clinic slot.';
  if (reason.length < MIN_REASON) errors.reason = 'Tell us the reason for your visit in a few words.';
  return errors;
}

export function BookingForm({ initialSlot = null }: { initialSlot?: ClinicSlot | null }) {
  const [slot, setSlot] = useState(initialSlot);
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const booking = useCreateAppointment();
  const headingRef = useRef<HTMLHeadingElement>(null);

  const refusal = booking.error;
  const isConflict = refusal instanceof ApiError && refusal.status === 409;

  function chooseSlot(next: ClinicSlot | null) {
    setSlot(next);
    setErrors((current) => ({ ...current, slot: undefined }));
    booking.reset();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (booking.isPending) return;
    const trimmed = reason.trim();
    const problems = validate(slot, trimmed);
    setErrors(problems);
    if (!slot || problems.reason) return;

    booking.mutate(
      { slot, reason: trimmed },
      {
        onSuccess: () => {
          setSlot(null);
          setReason('');
        },
        // The outcome is shown under the heading, which may be off screen on a phone.
        onSettled: () => headingRef.current?.focus(),
        onError: (error) => {
          if (!(error instanceof ApiError)) return;
          if (error.status === 422) {
            setErrors({ slot: error.details.resourceId, reason: error.details.reason });
          }
          // The slot is gone, so go back to the open ones. The reason stays as typed.
          if (error.status === 409 || error.status === 404) setSlot(null);
        },
      },
    );
  }

  return (
    <form noValidate onSubmit={submit} aria-labelledby="booking-heading" className="panel grid gap-5 p-5 sm:p-6">
      <h2 ref={headingRef} id="booking-heading" tabIndex={-1} className="text-2xl font-bold outline-none">
        Book an appointment
      </h2>

      {refusal && (
        <Alert tone="error" title={isConflict ? 'That booking was not made' : undefined}>
          {errorMessage(refusal)}
        </Alert>
      )}
      {booking.isSuccess && (
        <Alert tone="success" title="Request sent">
          {booking.data.resource.title} on {formatShortDate(booking.data.resource.startsAt)} at{' '}
          {formatTime(booking.data.resource.startsAt)}. The clinic will confirm it.
        </Alert>
      )}

      <SlotPicker selected={slot} onSelect={chooseSlot} error={errors.slot} />

      <Field
        id="reason"
        label="Reason for your visit"
        hint="Only clinic staff can read this."
        error={errors.reason}
      >
        {(control) => (
          <textarea
            {...control}
            rows={3}
            maxLength={MAX_REASON}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              setErrors((current) => ({ ...current, reason: undefined }));
            }}
            className={controlStyles}
          />
        )}
      </Field>

      <Button type="submit" isPending={booking.isPending}>
        {booking.isPending ? 'Sending request' : 'Request appointment'}
      </Button>
    </form>
  );
}
