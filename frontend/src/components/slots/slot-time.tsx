import { durationMinutes, splitTime } from '@/lib/format';

/** The start time set large, as on a printed timetable. */
export function SlotTime({ slot }: { slot: { startsAt: string; endsAt: string } }) {
  const { time, period } = splitTime(slot.startsAt);
  return (
    <p className="whitespace-nowrap">
      <time dateTime={slot.startsAt} className="font-display text-2xl font-bold tabular-nums">
        {time} <span className="text-base font-semibold">{period}</span>
      </time>
      <span className="block text-sm text-muted">{durationMinutes(slot)} minutes</span>
    </p>
  );
}
