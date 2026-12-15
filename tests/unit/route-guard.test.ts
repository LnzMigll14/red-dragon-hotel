import { expect, test } from "vitest";
import { routeGuard, safeNext } from "@/lib/route-guard";

test.each([
  ["/admin", null, "login"],
  ["/admin/rooms", "guest", "forbidden"],
  ["/admin", "admin", "allow"],
  ["/account/bookings", null, "login"],
  ["/book/dragon-suite", null, "login"],
  ["/book/dragon-suite", "guest", "allow"],
  ["/welcome", null, "login"],
  ["/reset-password", null, "login"],
  ["/rooms", null, "allow"],
  ["/administrator-bio", null, "allow"],
] as const)("%s as %s → %s", (path, role, want) => expect(routeGuard(path, role)).toBe(want));

test.each([
  ["/book/deluxe?guests=2", "/book/deluxe?guests=2"],
  ["https://evil.example", "/"],
  ["//evil.example", "/"],
  ["/\\evil.example", "/"],
  [null, "/"],
])("after sign-in, %s → %s", (next, want) => expect(safeNext(next)).toBe(want));
