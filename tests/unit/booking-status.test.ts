import { expect, test } from "vitest";
import { NEXT_STATUSES } from "@/lib/booking-status";

// The database allows the same steps: supabase/tests/admin_test.sql
test("each booking can only move to its next step", () => {
  expect(NEXT_STATUSES).toEqual({
    pending: ["confirmed", "cancelled"],
    confirmed: ["checked_in", "cancelled"],
    checked_in: ["checked_out"],
    checked_out: [],
    cancelled: [],
  });
});