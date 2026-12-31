'use client';

import { useState } from 'react';
import { StatusBadge, statusDetails } from '@/components/appointments/status-badge';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { cn } from '@/components/ui/cn';
import { ConfirmDialog } from '@/components/ui/dialog';
import { PageStepper } from '@/components/ui/pagination';
import { EmptyState } from '@/components/ui/states';
import { errorMessage } from '@/lib/api/error';
import { type Appointment, type AppointmentPage, type AppointmentStatus, STATUSES } from '@/lib/api/types';
import { formatShortDate, formatTime } from '@/lib/format';
import { useChangeStatus, useStaffAppointments } from '@/lib/queries/staff';

/** The one step forward offered for each open status. */
const nextStep: Partial<Record<AppointmentStatus, { status: AppointmentStatus; label: string }>> = {
  pending: { status: 'confirmed', label: 'Confirm' },
  confirmed: { status: 'completed', label: 'Mark completed' },
};

export function AppointmentQueue({ initialData }: { initialData: AppointmentPage }) {
  const [status, setStatus] = useState<AppointmentStatus | 'all'>('all');
  const [page, setPage] = useState(1);
  const [cancelling, setCancelling] = useState<Appointment | null>(null);
  const change = useChangeStatus();

  const isFirstView = status === 'all' && page === 1;
  const { data, error } = useStaffAppointments(status, page, isFirstView ? initialData : undefined);
  const counts = (data ?? initialData).meta.counts;
  const total = STATUSES.reduce((sum, name) => sum + counts[name], 0);
  const filters = [
    { value: 'all' as const, label: 'All', count: total },
    ...STATUSES.map((value) => ({ value, label: statusDetails[value].label, count: counts[value] })),
  ];

  return (
    <div className="grid gap-5">
      <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
        {filters.map(({ value, label, count }) => (
          <button
            key={value}
            type="button"
            aria-pressed={status === value}
            onClick={() => {
              setStatus(value);
              setPage(1);
            }}
            className={cn(
              'min-h-10 rounded-full border px-4 text-sm font-semibold',
              status === value
                ? 'border-pine-700 bg-pine-700 text-white'
                : 'border-field bg-white hover:border-pine-700 hover:text-pine-700',
            )}
          >
            {label} <span className="tabular-nums">({count})</span>
          </button>
        ))}
      </div>

      {error && <Alert tone="error">{errorMessage(error)}</Alert>}
      {change.error && !cancelling && <Alert tone="error">{errorMessage(change.error)}</Alert>}

      {data?.data.length === 0 ? (
        <EmptyState title="No appointments here">
          {status === 'all' ? 'Requests from students will appear here.' : 'Choose another status to see more.'}
        </EmptyState>
      ) : (
        <ul className="grid gap-3">
          {data?.data.map((appointment) => {
            const { resource: slot, student } = appointment;
            const step = nextStep[appointment.status];
            const isChanging = change.isPending && change.variables.id === appointment.id;
            return (
              <li
                key={appointment.id}
                className="panel grid gap-4 p-4 sm:p-5 lg:grid-cols-[1.1fr_1.4fr_auto] lg:items-center"
              >
                <div>
                  <h2 className="text-lg font-bold">{student.name}</h2>
                  <p className="text-sm break-words text-muted">{appointment.reason}</p>
                </div>
                <div>
                  <p className="font-semibold">
                    {formatShortDate(slot.startsAt)} at {formatTime(slot.startsAt)}
                  </p>
                  <p className="text-sm text-muted">
                    {slot.title} with {slot.clinician}, {slot.location}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 lg:w-68 lg:justify-end">
                  <StatusBadge appointment={appointment} />
                  {step && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        isPending={isChanging && !cancelling}
                        onClick={() => change.mutate({ id: appointment.id, status: step.status })}
                      >
                        {step.label}
                        <span className="sr-only"> for {student.name}</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={isChanging}
                        onClick={() => {
                          change.reset();
                          setCancelling(appointment);
                        }}
                      >
                        Cancel<span className="sr-only"> for {student.name}</span>
                      </Button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {data && <PageStepper page={page} totalPages={data.meta.totalPages} onChange={setPage} />}

      {cancelling && (
        <ConfirmDialog
          title="Cancel this appointment?"
          confirmLabel="Cancel appointment"
          dismissLabel="Keep it"
          isPending={change.isPending}
          error={change.error ? errorMessage(change.error) : undefined}
          onConfirm={() =>
            change.mutate({ id: cancelling.id, status: 'cancelled' }, { onSuccess: () => setCancelling(null) })
          }
          onClose={() => {
            setCancelling(null);
            change.reset();
          }}
        >
          {cancelling.student.name}, {formatShortDate(cancelling.resource.startsAt)} at{' '}
          {formatTime(cancelling.resource.startsAt)}. This cannot be undone, and the place opens for other
          students.
        </ConfirmDialog>
      )}
    </div>
  );
}
