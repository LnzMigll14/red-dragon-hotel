import { hourNow, todayISO } from "./dates";

// Hours a guest can say they'll arrive: from check-in (HOTEL.checkIn) to midnight.
// The bookings table has the same limits
export const FIRST_HOUR = 14;
export const LAST_HOUR = 23;

// The hours still ahead for this check-in date
export function arrivalHours(checkIn: string, today = todayISO(), hour = hourNow()) {
  const first = checkIn === today ? Math.max(FIRST_HOUR, hour) : FIRST_HOUR;
  return Array.from({ length: LAST_HOUR - first + 1 }, (_, i) => first + i);
}

const clock = (hour: number) => (hour === 24 ? "midnight" : `${hour % 12 || 12}:00 ${hour < 12 ? "AM" : "PM"}`);

export const formatArrival = (hour: number) => `${clock(hour)} – ${clock(hour + 1)}`; // "3:00 PM – 4:00 PM"
