import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { SlotFilters, type SlotFilterValues } from '@/components/slots/slot-filters';
import { SlotTimetable } from '@/components/slots/slot-timetable';
import { buttonStyles } from '@/components/ui/button';
import { Pagination } from '@/components/ui/pagination';
import { EmptyState, ListSkeleton } from '@/components/ui/states';
import { apiRequest } from '@/lib/api/server';
import { type ClinicSlot, type Paginated, SPECIALTIES } from '@/lib/api/types';
import { CORRELATION_HEADER } from '@/lib/correlation';

// SSR: places left change with every booking, so each request reads fresh data.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Clinic slots',
  description: 'Search upcoming campus clinic slots by clinician, specialty or place, and see which have places left.',
  alternates: { canonical: '/resources' },
};

const PAGE_SIZE = 10;
type SearchParams = Record<string, string | string[] | undefined>;

const single = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? '';

function readFilters(params: SearchParams): SlotFilterValues & { page: number } {
  const specialty = single(params.specialty);
  const page = Number(single(params.page));
  return {
    q: single(params.q).trim().slice(0, 80),
    specialty: SPECIALTIES.some((name) => name === specialty) ? specialty : '',
    available: single(params.available) === 'true',
    page: Number.isInteger(page) && page > 0 && page <= 10_000 ? page : 1,
  };
}

function toQuery({ q, specialty, available, page }: ReturnType<typeof readFilters>) {
  const query = new URLSearchParams();
  if (q) query.set('q', q);
  if (specialty) query.set('specialty', specialty);
  if (available) query.set('available', 'true');
  if (page > 1) query.set('page', String(page));
  return query.toString();
}

async function Results({ filters }: { filters: ReturnType<typeof readFilters> }) {
  const correlationId = (await headers()).get(CORRELATION_HEADER) ?? undefined;
  const query = new URLSearchParams(toQuery(filters));
  query.set('limit', String(PAGE_SIZE));
  const { data: slots, meta } = await apiRequest<Paginated<ClinicSlot>>(`/resources?${query}`, {
    correlationId,
  });
  if (filters.page > meta.totalPages) redirect(`/resources?${toQuery({ ...filters, page: meta.totalPages })}`);

  if (slots.length === 0) {
    return (
      <EmptyState
        title="No slots match your search"
        action={
          <Link href="/resources" className={buttonStyles({ variant: 'secondary' })}>
            Clear search
          </Link>
        }
      >
        Try a different word, choose another specialty, or include slots that are fully booked.
      </EmptyState>
    );
  }

  return (
    <div className="grid gap-8">
      <p role="status" className="text-muted">
        {meta.total} upcoming {meta.total === 1 ? 'slot' : 'slots'}
        {filters.q && <> matching “{filters.q}”</>}
      </p>
      <SlotTimetable slots={slots} />
      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        hrefFor={(page) => `/resources?${toQuery({ ...filters, page })}`}
      />
    </div>
  );
}

export default async function ResourcesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const filters = readFilters(await searchParams);
  const key = toQuery(filters);

  return (
    <div className="shell grid gap-8 py-10 lg:py-14">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">Clinic slots</h1>
        <p className="mt-2 text-lg text-muted">Upcoming times at the campus clinic, shown in Pakistan time.</p>
      </div>
      <SlotFilters key={key} values={filters} />
      <Suspense key={`results-${key}`} fallback={<ListSkeleton rows={6} label="Loading clinic slots" />}>
        <Results filters={filters} />
      </Suspense>
    </div>
  );
}
