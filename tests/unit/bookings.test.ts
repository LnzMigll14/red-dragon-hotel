import { expect, test } from "vitest";
import { canCancel, isUpcoming, type Booking } from "@/lib/bookings";

const today = "2026-12-15";
const stay = (status: string, check_in: string, check_out: string) => ({ status, check_in, check_out }) as Booking;

test.each([
  // status, check-in, check-out, upcoming?, can cancel?
  ["confirmed", "2026-12-16", "2026-12-18", true, true],
  ["pending", "2026-12-16", "2026-12-18", true, true],
  ["confirmed", "2026-12-15", "2026-12-17", true, false], // arriving today: too late to cancel
  ["checked_in", "2026-12-13", "2026-12-15", true, false], // leaving today
  ["confirmed", "2026-12-10", "2026-12-12", false, false], // never arrived
  ["checked_out", "2026-12-10", "2026-12-12", false, false],
  ["cancelled", "2026-12-20", "2026-12-22", false, false],
])("%s, %s to %s: upcoming %s, can cancel %s", (status, from, to, upcoming, cancel) => {
  expect(isUpcoming(stay(status, from, to), today)).toBe(upcoming);
  expect(canCancel(stay(status, from, to), today)).toBe(cancel);
});
