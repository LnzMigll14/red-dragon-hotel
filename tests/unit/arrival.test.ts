import { expect, test } from "vitest";
import { arrivalHours, formatArrival } from "@/lib/arrival";

const today = "2026-12-15";

test.each([
  // check-in, hour now, first choice
  ["2026-12-16", 20, 14], // another day: the whole list, whatever the time is now
  ["2026-12-15", 9, 14], // today, before check-in opens
  ["2026-12-15", 18, 18], // today, already evening: nothing in the past
  ["2026-12-15", 23, 23], // the last hour is still there
])("check-in %s at %i:00 starts from %i:00", (checkIn, hour, first) => {
  const hours = arrivalHours(checkIn, today, hour);
  expect(hours[0]).toBe(first);
  expect(hours.at(-1)).toBe(23);
});

test("hours read like a clock", () => {
  expect(formatArrival(14)).toBe("2:00 PM – 3:00 PM");
  expect(formatArrival(23)).toBe("11:00 PM – midnight");
});
