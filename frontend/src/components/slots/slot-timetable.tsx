import type { ClinicSlot } from '@/lib/api/types';
import { formatLongDate, toCampusDate } from '@/lib/format';
import { SlotCard } from './slot-card';

function groupByDay(slots: ClinicSlot[]) {
  const days = new Map<string, ClinicSlot[]>();
  for (const slot of slots) {
    const date = toCampusDate(slot.startsAt);
    days.set(date, [...(days.get(date) ?? []), slot]);
  }
  return [...days.values()];
}

export function SlotTimetable({ slots }: { slots: ClinicSlot[] }) {
  return (
    <div className="grid gap-8">
      {groupByDay(slots).map((daySlots) => {
        const heading = formatLongDate(daySlots[0]!.startsAt);
        return (
          <section key={heading} aria-label={heading} className="grid gap-3">
            <h2 className="text-xl font-bold">{heading}</h2>
            <ul className="grid gap-3">
              {daySlots.map((slot) => (
                <li key={slot.id}>
                  <SlotCard slot={slot} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
