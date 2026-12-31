// Clinic times are always shown in campus time, whatever the visitor's device is set to.
const TIME_ZONE = 'Asia/Karachi';
const UTC_OFFSET = '+05:00';

const longDate = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long' });
const shortDate = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short' });
const isoDate = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE });
const clock = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

const withoutCommas = (text: string) => text.replace(/,/g, '');

/** Monday 4 January */
export const formatLongDate = (iso: string) => withoutCommas(longDate.format(new Date(iso)));
/** Mon 4 Jan */
export const formatShortDate = (iso: string) => withoutCommas(shortDate.format(new Date(iso)));
/** 2027-01-04, the campus calendar day */
export const toCampusDate = (iso: string) => isoDate.format(new Date(iso));
/** 09:30, 24-hour campus time for form fields */
export const toCampusTime = (iso: string) => clock.format(new Date(iso));
/** Turns form values in campus time into an ISO timestamp. */
export const fromCampusTime = (date: string, time: string) =>
  new Date(`${date}T${time}:00${UTC_OFFSET}`).toISOString();

export function splitTime(iso: string) {
  const [hour = '0', minute = '00'] = toCampusTime(iso).split(':');
  const hours = Number(hour);
  return { time: `${hours % 12 || 12}:${minute}`, period: hours < 12 ? 'am' : 'pm' };
}

/** 9:30 am */
export const formatTime = (iso: string) => {
  const { time, period } = splitTime(iso);
  return `${time} ${period}`;
};

export const durationMinutes = (slot: { startsAt: string; endsAt: string }) =>
  Math.round((Date.parse(slot.endsAt) - Date.parse(slot.startsAt)) / 60_000);

export const hasStarted = (slot: { startsAt: string }) => Date.parse(slot.startsAt) <= Date.now();

export function availabilityLabel({ available, capacity }: { available: number; capacity: number }) {
  if (available === 0) return 'Fully booked';
  if (capacity === 1) return 'Available';
  return `${available} of ${capacity} places left`;
}
