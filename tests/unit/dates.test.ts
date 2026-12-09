import { expect, test } from "vitest";
import { addDays, addMonths, monthOf, nights, todayISO } from "@/lib/dates";
import { formatPHP } from "@/lib/money";

test("nights is TZ-independent", () => {
  process.env.TZ = "Asia/Manila";
  expect(nights("2026-12-10", "2026-12-12")).toBe(2);
});

test("nights across month end", () => expect(nights("2027-01-31", "2027-02-02")).toBe(2));

test("nights is 0 until both dates are set", () => expect(nights("2026-12-10", "")).toBe(0));

test("todayISO is a YYYY-MM-DD date", () => expect(todayISO()).toMatch(/^\d{4}-\d{2}-\d{2}$/));

test("calendar steps across month and year ends", () => {
  expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  expect(addMonths(monthOf("2026-12-28"), 1)).toBe("2027-01-01");
  expect(addMonths("2027-01-01", -1)).toBe("2026-12-01");
});

test("formatPHP", () => {
  expect(formatPHP(250000)).toBe("₱2,500.00");
  expect(formatPHP(250000, { whole: true })).toBe("₱2,500");
});
