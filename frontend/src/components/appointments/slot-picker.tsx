'use client';

import { useId, useState } from 'react';
import { AvailabilityBadge } from '@/components/slots/availability-badge';
import { Button } from '@/components/ui/button';
import { controlStyles, FieldError } from '@/components/ui/field';
import type { ClinicSlot } from '@/lib/api/types';
import { formatShortDate, formatTime } from '@/lib/format';
import { useSlots } from '@/lib/queries/slots';
import { useDebounced } from '@/lib/use-debounced';

const SHOWN = 5;

interface Props {
  selected: ClinicSlot | null;
  onSelect: (slot: ClinicSlot | null) => void;
  error?: string;
}

export function SlotPicker({ selected, onSelect, error }: Props) {
  if (selected) {
    return (
      <div className="grid gap-1.5">
        <p className="font-semibold">Clinic slot</p>
        <div className="flex items-start justify-between gap-3 rounded-lg border border-pine-600 bg-pine-50 px-4 py-3">
          <div>
            <p className="font-semibold">{selected.title}</p>
            <p className="text-sm">{selected.clinician}</p>
            <p className="text-sm text-muted">
              {formatShortDate(selected.startsAt)} at {formatTime(selected.startsAt)}, {selected.location}
            </p>
          </div>
          <Button variant="quiet" size="sm" className="-my-1 -mr-2" onClick={() => onSelect(null)}>
            Change<span className="sr-only"> clinic slot</span>
          </Button>
        </div>
      </div>
    );
  }
  return <SlotSearch onSelect={onSelect} error={error} />;
}

function SlotSearch({ onSelect, error }: Omit<Props, 'selected'>) {
  const id = useId();
  const [search, setSearch] = useState('');
  const q = useDebounced(search.trim());
  const { data, isPending, isError } = useSlots({ q, available: true, limit: SHOWN });

  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined} className="grid gap-2">
      <legend className="mb-1.5 font-semibold">Clinic slot</legend>
      <input
        type="search"
        aria-label="Search open slots"
        placeholder="Search by clinician or visit type"
        maxLength={80}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className={controlStyles}
      />
      <div aria-live="polite">
        {isPending && <p className="py-3 text-muted">Loading open slots…</p>}
        {isError && <p className="py-3 text-danger-600">Open slots could not be loaded. Refresh to try again.</p>}
        {data?.data.length === 0 && <p className="py-3 text-muted">No open slots match. Try another word.</p>}
      </div>
      <ul className="grid gap-2">
        {data?.data.map((slot) => (
          <li key={slot.id}>
            <button
              type="button"
              onClick={() => onSelect(slot)}
              className="flex w-full items-center justify-between gap-3 rounded-lg border border-line px-4 py-2.5 text-left hover:border-pine-600 hover:bg-pine-50"
            >
              <span>
                <span className="block font-semibold">{slot.title}</span>
                <span className="block text-sm text-muted">
                  {formatShortDate(slot.startsAt)} at {formatTime(slot.startsAt)} with {slot.clinician}
                </span>
              </span>
              {slot.capacity > 1 && <AvailabilityBadge slot={slot} />}
            </button>
          </li>
        ))}
      </ul>
      {data && data.meta.total > SHOWN && (
        <p className="text-sm text-muted">
          Showing the next {SHOWN} of {data.meta.total} open slots. Search to narrow them down.
        </p>
      )}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </fieldset>
  );
}
