'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';
import { AvailabilityBadge } from '@/components/slots/availability-badge';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ConfirmDialog, Dialog } from '@/components/ui/dialog';
import { controlStyles } from '@/components/ui/field';
import { PageStepper } from '@/components/ui/pagination';
import { EmptyState, ListSkeleton } from '@/components/ui/states';
import { errorMessage } from '@/lib/api/error';
import type { ClinicSlot, Paginated } from '@/lib/api/types';
import { formatShortDate, formatTime } from '@/lib/format';
import { useSlots } from '@/lib/queries/slots';
import { useRemoveSlot } from '@/lib/queries/staff';
import { useDebounced } from '@/lib/use-debounced';
import { SlotForm } from './slot-form';

type Editing = { slot?: ClinicSlot } | null;

export function SlotManager({ initialData }: { initialData: Paginated<ClinicSlot> }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Editing>(null);
  const [removing, setRemoving] = useState<ClinicSlot | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const removal = useRemoveSlot();

  const q = useDebounced(search.trim());
  const { data, error, isPending } = useSlots(
    { q, page, limit: 10 },
    { initialData: !q && page === 1 ? initialData : undefined },
  );

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <input
          type="search"
          aria-label="Search clinic slots"
          placeholder="Search by clinician, visit type or place"
          maxLength={80}
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          className={`${controlStyles} max-w-md`}
        />
        <Button
          onClick={() => {
            setNotice(null);
            setEditing({});
          }}
        >
          <Plus aria-hidden className="size-4" /> Publish a slot
        </Button>
      </div>

      {notice && <Alert tone="success">{notice}</Alert>}
      {error && <Alert tone="error">{errorMessage(error)}</Alert>}
      {isPending && <ListSkeleton label="Loading clinic slots" />}
      {data?.data.length === 0 && (
        <EmptyState title="No slots found">Try another search, or publish a new slot.</EmptyState>
      )}

      <ul className="grid gap-3">
        {data?.data.map((slot) => (
          <li
            key={slot.id}
            className="panel grid gap-3 p-4 sm:p-5 lg:grid-cols-[10rem_1fr_auto_auto] lg:items-center lg:gap-6"
          >
            <p className="font-semibold">
              {formatShortDate(slot.startsAt)}
              <span className="block font-normal text-muted">{formatTime(slot.startsAt)}</span>
            </p>
            <div>
              <h2 className="text-lg font-bold">{slot.title}</h2>
              <p className="text-sm text-muted">
                {slot.clinician}, {slot.location}
              </p>
            </div>
            <AvailabilityBadge slot={slot} />
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setNotice(null);
                  setEditing({ slot });
                }}
              >
                Edit<span className="sr-only"> {slot.title}</span>
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setNotice(null);
                  setRemoving(slot);
                }}
              >
                Remove<span className="sr-only"> {slot.title}</span>
              </Button>
            </div>
          </li>
        ))}
      </ul>

      {data && <PageStepper page={page} totalPages={data.meta.totalPages} onChange={setPage} />}

      {editing && (
        <Dialog title={editing.slot ? 'Edit clinic slot' : 'Publish a clinic slot'} onClose={() => setEditing(null)}>
          <SlotForm
            slot={editing.slot}
            onCancel={() => setEditing(null)}
            onSaved={() => {
              setNotice(editing.slot ? 'Changes saved.' : 'Slot published. Students can book it now.');
              setEditing(null);
            }}
          />
        </Dialog>
      )}
      {removing && (
        <ConfirmDialog
          title="Remove this clinic slot?"
          confirmLabel="Remove slot"
          dismissLabel="Keep it"
          isPending={removal.isPending}
          error={removal.error ? errorMessage(removal.error) : undefined}
          onConfirm={() =>
            removal.mutate(removing.id, {
              onSuccess: () => {
                setRemoving(null);
                setNotice('Slot removed.');
              },
            })
          }
          onClose={() => {
            setRemoving(null);
            removal.reset();
          }}
        >
          {removing.title} with {removing.clinician} on {formatShortDate(removing.startsAt)} at{' '}
          {formatTime(removing.startsAt)}. Students will no longer see it.
        </ConfirmDialog>
      )}
    </div>
  );
}
