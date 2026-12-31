import { MapPin } from 'lucide-react';
import Link from 'next/link';
import type { ClinicSlot } from '@/lib/api/types';
import { formatLongDate, formatTime } from '@/lib/format';
import { AvailabilityBadge } from './availability-badge';
import { SlotTime } from './slot-time';

/** One row of the clinic timetable. The whole row opens the slot. */
export function SlotCard({ slot }: { slot: ClinicSlot }) {
  return (
    <article className="panel relative grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 p-4 transition-colors hover:border-pine-600 sm:grid-cols-[7rem_1fr_auto] sm:px-6 sm:py-5">
      <SlotTime slot={slot} />
      <div className="col-span-2 row-start-2 sm:col-span-1 sm:col-start-2 sm:row-start-1">
        <h3 className="text-lg font-bold">
          <Link
            href={`/resources/${slot.id}`}
            aria-label={`${slot.title} with ${slot.clinician}, ${formatLongDate(slot.startsAt)} at ${formatTime(slot.startsAt)}`}
            className="after:absolute after:inset-0 after:rounded-2xl"
          >
            {slot.title}
          </Link>
        </h3>
        <p>
          {slot.clinician} <span className="text-muted">({slot.specialty})</span>
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
          <MapPin aria-hidden className="size-4 shrink-0" /> {slot.location}
        </p>
      </div>
      <AvailabilityBadge slot={slot} />
    </article>
  );
}
