'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { formatShortDate, splitTime } from '@/lib/format';
import { useSlots } from '@/lib/queries/slots';

const SHOWN = 4;

/** Live times on the otherwise static landing page. */
export function NextAvailable() {
  const { data, isPending, isError } = useSlots({ available: true, limit: SHOWN });

  return (
    <section aria-labelledby="next-available" className="rounded-2xl bg-pine-900 p-5 text-white sm:p-7">
      <h2 id="next-available" className="text-xl font-bold">
        Next available
      </h2>
      <div className="mt-3 min-h-84">
        {isPending && <p className="py-4 text-pine-100">Finding the next open times…</p>}
        {isError && (
          <p className="py-4 text-pine-100">
            Open times could not be loaded just now. You can still browse the full timetable.
          </p>
        )}
        {data?.data.length === 0 && (
          <p className="py-4 text-pine-100">Every published slot is booked. New times are added each day.</p>
        )}
        <ul className="divide-y divide-white/15">
          {data?.data.map((slot) => {
            const { time, period } = splitTime(slot.startsAt);
            return (
              <li key={slot.id}>
                <Link
                  href={`/resources/${slot.id}`}
                  className="group grid min-h-21 grid-cols-[6.5rem_1fr_auto] items-center gap-3 focus-visible:outline-amber-300"
                >
                  <span>
                    <span className="block font-display text-2xl font-bold tabular-nums">
                      {time} <span className="text-base">{period}</span>
                    </span>
                    <span className="block text-sm text-pine-100">{formatShortDate(slot.startsAt)}</span>
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold underline-offset-4 group-hover:underline">
                      {slot.title}
                    </span>
                    <span className="block text-sm text-pine-100">{slot.clinician}</span>
                  </span>
                  <ArrowRight aria-hidden className="size-5 text-amber-300" />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
