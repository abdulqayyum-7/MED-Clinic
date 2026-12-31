'use client';

import { type FormEvent, useState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { controlStyles, Field, TextField } from '@/components/ui/field';
import { ApiError, errorMessage, type FieldErrors } from '@/lib/api/error';
import { type ClinicSlot, SPECIALTIES, type SlotInput, type Specialty } from '@/lib/api/types';
import { durationMinutes, fromCampusTime, toCampusDate, toCampusTime } from '@/lib/format';
import { useSaveSlot } from '@/lib/queries/staff';

type FormValues = Record<
  'title' | 'description' | 'clinician' | 'specialty' | 'location' | 'date' | 'time' | 'minutes' | 'capacity',
  string
>;

/** Reads the form, or reports the schedule fields that are missing. The API checks everything else. */
function readSlot(values: FormValues): { input: SlotInput } | { errors: FieldErrors } {
  const minutes = Number(values.minutes);
  const errors: FieldErrors = {
    ...(values.date ? {} : { date: 'Choose a date.' }),
    ...(values.time ? {} : { startsAt: 'Choose a start time.' }),
    ...(Number.isInteger(minutes) && minutes >= 5 && minutes <= 480
      ? {}
      : { endsAt: 'Enter a length from 5 to 480 minutes.' }),
  };
  if (Object.keys(errors).length > 0) return { errors };

  const startsAt = fromCampusTime(values.date, values.time);
  return {
    input: {
      title: values.title,
      description: values.description,
      clinician: values.clinician,
      specialty: values.specialty as Specialty,
      location: values.location,
      startsAt,
      endsAt: new Date(Date.parse(startsAt) + minutes * 60_000).toISOString(),
      capacity: Number(values.capacity),
    },
  };
}

export function SlotForm({
  slot,
  onSaved,
  onCancel,
}: {
  slot?: ClinicSlot;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const save = useSaveSlot();
  const [errors, setErrors] = useState<FieldErrors>({});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = readSlot(Object.fromEntries(new FormData(event.currentTarget)) as FormValues);
    if ('errors' in result) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    save.mutate(
      { id: slot?.id, input: result.input },
      {
        onSuccess: onSaved,
        onError: (error) => setErrors(error instanceof ApiError ? error.details : {}),
      },
    );
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      {save.error && (
        <Alert tone="error" className="sm:col-span-2">
          {errorMessage(save.error)}
        </Alert>
      )}
      <TextField
        id="title"
        name="title"
        label="Visit type"
        className="sm:col-span-2"
        defaultValue={slot?.title}
        error={errors.title}
      />
      <Field
        id="description"
        label="What the visit covers"
        className="sm:col-span-2"
        error={errors.description}
      >
        {(control) => (
          <textarea
            {...control}
            name="description"
            rows={3}
            maxLength={600}
            defaultValue={slot?.description}
            className={controlStyles}
          />
        )}
      </Field>
      <TextField
        id="clinician"
        name="clinician"
        label="Clinician"
        defaultValue={slot?.clinician}
        error={errors.clinician}
      />
      <Field id="slot-specialty" label="Specialty" error={errors.specialty}>
        {(control) => (
          <select {...control} name="specialty" defaultValue={slot?.specialty} className={controlStyles}>
            {SPECIALTIES.map((specialty) => (
              <option key={specialty}>{specialty}</option>
            ))}
          </select>
        )}
      </Field>
      <TextField
        id="location"
        name="location"
        label="Place"
        className="sm:col-span-2"
        defaultValue={slot?.location}
        error={errors.location}
      />
      <TextField
        id="date"
        name="date"
        type="date"
        label="Date"
        defaultValue={slot && toCampusDate(slot.startsAt)}
        error={errors.date}
      />
      <TextField
        id="time"
        name="time"
        type="time"
        label="Start time"
        defaultValue={slot && toCampusTime(slot.startsAt)}
        error={errors.startsAt}
      />
      <TextField
        id="minutes"
        name="minutes"
        type="number"
        inputMode="numeric"
        min={5}
        max={480}
        label="Length in minutes"
        defaultValue={slot ? durationMinutes(slot) : 20}
        error={errors.endsAt}
      />
      <TextField
        id="capacity"
        name="capacity"
        type="number"
        inputMode="numeric"
        min={1}
        max={200}
        label="Places"
        defaultValue={slot?.capacity ?? 1}
        error={errors.capacity}
      />
      <div className="flex justify-end gap-3 pt-2 sm:col-span-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" isPending={save.isPending}>
          {slot ? 'Save changes' : 'Publish slot'}
        </Button>
      </div>
    </form>
  );
}
