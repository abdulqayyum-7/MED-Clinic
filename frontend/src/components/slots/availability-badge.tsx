import { cn } from '@/components/ui/cn';
import type { ClinicSlot } from '@/lib/api/types';
import { availabilityLabel } from '@/lib/format';

export function AvailabilityBadge({ slot }: { slot: Pick<ClinicSlot, 'available' | 'capacity'> }) {
  const isFull = slot.available === 0;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold whitespace-nowrap',
        isFull ? 'bg-line text-ink' : 'bg-pine-100 text-pine-900',
      )}
    >
      <span aria-hidden className={cn('size-2 rounded-full', isFull ? 'bg-muted' : 'bg-pine-600')} />
      {availabilityLabel(slot)}
    </span>
  );
}
