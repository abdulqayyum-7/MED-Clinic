import { CalendarDays, ChevronLeft, Clock, MapPin, UserRound } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { AvailabilityBadge } from '@/components/slots/availability-badge';
import { buttonStyles } from '@/components/ui/button';
import { ApiError } from '@/lib/api/error';
import { apiRequest } from '@/lib/api/server';
import type { ClinicSlot, Paginated, Single } from '@/lib/api/types';
import { durationMinutes, formatLongDate, formatTime, hasStarted } from '@/lib/format';

// ISR: served from cache and rebuilt at most once a minute. Bookings and staff
// edits also refresh the page at once through revalidatePath().
export const revalidate = 60;

/** Prebuilds the next slots. Others are built on their first visit. */
export async function generateStaticParams() {
  try {
    const { data } = await apiRequest<Paginated<ClinicSlot>>('/resources?limit=20', { revalidate });
    return data.map(({ id }) => ({ id }));
  } catch {
    return []; // the build must not depend on the API being up
  }
}

const getSlot = cache(async (id: string) => {
  try {
    return (await apiRequest<Single<ClinicSlot>>(`/resources/${encodeURIComponent(id)}`, { revalidate })).data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
});

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slot = await getSlot((await params).id);
  return {
    title: `${slot.title} with ${slot.clinician}`,
    description: `${slot.title} on ${formatLongDate(slot.startsAt)} at ${formatTime(slot.startsAt)}, ${slot.location}.`,
    alternates: { canonical: `/resources/${slot.id}` },
  };
}

export default async function SlotPage({ params }: Props) {
  const slot = await getSlot((await params).id);
  const isOver = hasStarted(slot);
  const canBook = !isOver && slot.available > 0;

  const facts = [
    { icon: CalendarDays, label: 'Date', value: formatLongDate(slot.startsAt) },
    {
      icon: Clock,
      label: 'Time',
      value: `${formatTime(slot.startsAt)} to ${formatTime(slot.endsAt)} (${durationMinutes(slot)} minutes)`,
    },
    { icon: MapPin, label: 'Place', value: slot.location },
    { icon: UserRound, label: 'Clinician', value: slot.clinician },
  ];

  return (
    <div className="shell py-8 lg:py-12">
      <Link
        href="/resources"
        className="inline-flex min-h-11 items-center gap-1 font-medium text-pine-700 underline-offset-4 hover:underline"
      >
        <ChevronLeft aria-hidden className="size-4" /> All clinic slots
      </Link>
      <div className="mt-4 grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-start lg:gap-14">
        <article>
          <p className="font-semibold text-pine-700">{slot.specialty}</p>
          <h1 className="mt-1 text-4xl font-bold tracking-tight sm:text-5xl">{slot.title}</h1>
          <p className="mt-5 max-w-2xl text-lg">{slot.description}</p>
          <dl className="mt-8 grid gap-x-8 gap-y-6 border-t border-line pt-8 sm:grid-cols-2">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="pl-8">
                <dt className="relative text-sm text-muted">
                  <Icon aria-hidden className="absolute top-0.5 -left-8 size-5 text-pine-600" />
                  {label}
                </dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </article>

        <aside aria-label="Booking" className="panel grid gap-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-display text-xl font-bold">
              {formatTime(slot.startsAt)}
              <span className="block font-sans text-base font-normal text-muted">{formatLongDate(slot.startsAt)}</span>
            </p>
            {!isOver && <AvailabilityBadge slot={slot} />}
          </div>
          {canBook ? (
            <>
              <Link href={`/dashboard?slot=${slot.id}`} className={buttonStyles()}>
                Book this slot
              </Link>
              <p className="text-sm text-muted">
                You will sign in first if you have not already. The clinic confirms each request.
              </p>
            </>
          ) : (
            <>
              <p>
                {isOver
                  ? 'This slot has already started, so it can no longer be booked.'
                  : 'Every place in this slot is taken. A place opens again if someone cancels.'}
              </p>
              <Link
                href={`/resources?specialty=${encodeURIComponent(slot.specialty)}&available=true`}
                className={buttonStyles({ variant: 'secondary' })}
              >
                See other {slot.specialty} times
              </Link>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
