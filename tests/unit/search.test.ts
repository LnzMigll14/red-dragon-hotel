import { expect, test } from "vitest";
import { stayQuery, parseSearch } from "@/lib/search";

const today = "2026-12-10";

test("a valid search", () => {
  expect(parseSearch({ checkIn: "2026-12-20", checkOut: "2026-12-23", guests: "2" }, today)).toEqual({
    checkIn: "2026-12-20", checkOut: "2026-12-23", guests: 2, nights: 3,
  });
});

test("no dates: browse everything, no error", () => {
  expect(parseSearch({}, today)).toEqual({ checkIn: "", checkOut: "", guests: 2, nights: 0 });
});

test.each([
  ["past check-in", { checkIn: "2026-12-01", checkOut: "2026-12-03" }],
  ["same day", { checkIn: "2026-12-20", checkOut: "2026-12-20" }],
  ["31 nights", { checkIn: "2027-01-01", checkOut: "2027-02-01" }],
  ["not a real day", { checkIn: "2027-02-30", checkOut: "2027-03-02" }],
  ["garbage", { checkIn: "soon", checkOut: "later" }],
  ["too many guests", { checkIn: "2026-12-20", checkOut: "2026-12-23", guests: "9" }],
  ["guests not a number", { guests: "abc" }],
])("%s → error, no stay", (_, params) => {
  const s = parseSearch(params, today);
  expect(s.nights).toBe(0);
  expect(s.error).toBeTruthy();
});

test("stayQuery carries a valid stay", () => {
  expect(stayQuery({ checkIn: "2026-12-20", checkOut: "2026-12-23", guests: 2, nights: 3 }))
    .toBe("?checkIn=2026-12-20&checkOut=2026-12-23&guests=2");
});
test("stayQuery is empty without a stay", () => {
  expect(stayQuery({ checkIn: "", checkOut: "", guests: 2, nights: 0 })).toBe("");
});


