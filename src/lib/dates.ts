// Dates travel as "YYYY-MM-DD" strings: they compare and sort as plain strings,
// and they never shift when a time zone changes.

const DAY_MS = 86_400_000;

// Built from local parts: toISOString would shift the date into UTC
export function toISODate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function fromISODate(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

// Today at the hotel, so a guest abroad can't pick a day that is already over in Manila
export function todayISO(timeZone = "Asia/Manila") {
  // en-CA writes dates as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

// The hour at the hotel right now, 0 to 23
export const hourNow = (timeZone = "Asia/Manila") =>
  Number(new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", hourCycle: "h23" }).format(new Date()));

// "YYYY-MM-DD" parses as UTC midnight, so the difference is whole days in every time zone
export function nights(checkIn: string, checkOut: string) {
  if (!checkIn || !checkOut) return 0;
  return (Date.parse(checkOut) - Date.parse(checkIn)) / DAY_MS;
}

export function addDays(s: string, n: number) {
  const d = fromISODate(s);
  d.setDate(d.getDate() + n);
  return toISODate(d);
}

// A month is kept as its 1st day ("2026-12-01"), so months compare as plain strings too
export const monthOf = (s: string) => s.slice(0, 8) + "01";

export function addMonths(month: string, n: number) {
  const d = fromISODate(month);
  return toISODate(new Date(d.getFullYear(), d.getMonth() + n, 1));
}

// Built once: a formatter is slow to create, and the calendar formats every day on each render
const shortDate = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });
const longDate = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const monthYear = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });

export const formatShortDate = (s: string) => shortDate.format(fromISODate(s)); // "Mon 28 Dec"
export const formatLongDate = (s: string) => longDate.format(fromISODate(s)); // "Monday 28 December 2026"
export const formatMonth = (s: string) => monthYear.format(fromISODate(s)); // "December 2026"
