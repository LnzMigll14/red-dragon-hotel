import { expect, test } from "vitest";
import { bookingErrorMessage } from "@/lib/errors";

test.each([
  ["invalid_dates", /1 to 30 nights/],
  ["too_many_guests", /too small/],
  ["no_availability", /just sold out/],
  ["not_allowed", /couldn't find/],
  ["invalid_transition", /no longer be changed/],
  ["connection refused at 10.0.0.1", /^Something went wrong/], // never show a guest the raw error
])("%s → %s", (message, want) => expect(bookingErrorMessage({ message })).toMatch(want));
