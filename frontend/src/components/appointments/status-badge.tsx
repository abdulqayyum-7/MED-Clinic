import { Ban, Check, CheckCheck, Clock, LoaderCircle } from 'lucide-react';
import { cn } from '@/components/ui/cn';
import type { Appointment, AppointmentStatus } from '@/lib/api/types';

export const statusDetails: Record<AppointmentStatus, { label: string; icon: typeof Clock; tone: string }> = {
  pending: { label: 'Awaiting confirmation', icon: Clock, tone: 'bg-amber-50 text-amber-800' },
  confirmed: { label: 'Confirmed', icon: Check, tone: 'bg-pine-100 text-pine-900' },
  completed: { label: 'Completed', icon: CheckCheck, tone: 'bg-line text-ink' },
  cancelled: { label: 'Cancelled', icon: Ban, tone: 'bg-danger-50 text-danger-700' },
};

export function StatusBadge({ appointment }: { appointment: Pick<Appointment, 'status' | 'isSending'> }) {
  const details = statusDetails[appointment.status];
  const Icon = appointment.isSending ? LoaderCircle : details.icon;
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold whitespace-nowrap',
        details.tone,
      )}
    >
      <Icon aria-hidden className={cn('size-4', appointment.isSending && 'animate-spin')} />
      {appointment.isSending ? 'Sending request' : details.label}
    </span>
  );
}
