'use client';

import { type KeyboardEvent, useState } from 'react';
import { cn } from '@/components/ui/cn';
import type { AppointmentPage, ClinicSlot, Paginated } from '@/lib/api/types';
import { AppointmentQueue } from './appointment-queue';
import { SlotManager } from './slot-manager';

const tabs = [
  { id: 'appointments', label: 'Appointments' },
  { id: 'slots', label: 'Clinic slots' },
] as const;

/** The first page of each list comes from the server, then TanStack Query keeps it current. */
export function StaffDesk({ appointments, slots }: { appointments: AppointmentPage; slots: Paginated<ClinicSlot> }) {
  const [active, setActive] = useState<(typeof tabs)[number]['id']>('appointments');

  function moveWithArrows(event: KeyboardEvent) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const next = active === 'appointments' ? 'slots' : 'appointments';
    setActive(next);
    document.getElementById(`tab-${next}`)?.focus();
  }

  return (
    <div className="grid gap-6">
      <div role="tablist" aria-label="Staff desk" className="flex gap-6 border-b border-line">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            id={`tab-${id}`}
            type="button"
            role="tab"
            aria-selected={active === id}
            aria-controls={`panel-${id}`}
            tabIndex={active === id ? 0 : -1}
            onClick={() => setActive(id)}
            onKeyDown={moveWithArrows}
            className={cn(
              '-mb-px min-h-11 border-b-3 text-lg font-semibold',
              active === id ? 'border-pine-700 text-pine-700' : 'border-transparent text-muted hover:text-ink',
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${active}`} aria-labelledby={`tab-${active}`}>
        {active === 'appointments' ? (
          <AppointmentQueue initialData={appointments} />
        ) : (
          <SlotManager initialData={slots} />
        )}
      </div>
    </div>
  );
}
