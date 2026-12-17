import { afterEach, expect, test, vi } from "vitest";
import type { Booking } from "@/lib/bookings";
import { bookingCancelledEmail, bookingConfirmedEmail } from "@/lib/server/booking-email";
import { sendEmail } from "@/lib/server/send-email";

const send = vi.hoisted(() => vi.fn());
vi.mock("resend", () => ({ Resend: class { emails = { send }; } }));

const booking: Booking = {
  id: "9b0a1c72-fdc6-4d7e-8c2c-2e7a4d2337d0",
  check_in: "2099-01-14",
  check_out: "2099-01-16",
  arrival_hour: 18,
  guests: 2,
  total_cents: 800000,
  status: "confirmed",
  payment_method: "pay_at_hotel",
  payment_status: "unpaid",
  room: { type: { slug: "deluxe", name: "Deluxe", photos: [] } },
};
const site = "https://hotel.example";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  send.mockReset();
});

test("carries everything the guest needs, in both versions", () => {
  const { html, text } = bookingConfirmedEmail(booking, "Maria Santos", site);
  for (const part of ["Maria, your", "9B0A1C72", "Deluxe", "14 January 2099, 6:00 PM – 7:00 PM", "₱8,000", "Pay at the front desk", `${site}/account/bookings`, "cancel for free"]) {
    expect(html).toContain(part);
    expect(text).toContain(part);
  }
});

test("doesn't offer cancelling on the day of arrival", () => {
  expect(bookingConfirmedEmail({ ...booking, check_in: "2020-01-01" }, "Maria", site).text).not.toContain("cancel for free");
});

test("the cancelled email says who cancelled, and what happens to the money", () => {
  const cancelled: Booking = { ...booking, status: "cancelled" };
  const byGuest = bookingCancelledEmail(cancelled, "Maria Santos", site, "guest").text;
  expect(byGuest).toContain("Maria, your booking has been cancelled, as you asked.");
  expect(byGuest).toContain("Payment: Nothing to pay");
  expect(byGuest).not.toContain("cancel for free");

  const byDesk = bookingCancelledEmail({ ...cancelled, payment_status: "refunded" }, undefined, site, "front desk").text;
  expect(byDesk).toContain("Your booking has been cancelled by the front desk.");
  expect(byDesk).toContain("Payment: ₱8,000 refunded");
});

test("a name can't add its own HTML", () => {
  const { html } = bookingConfirmedEmail(booking, "<img/src=x>", site);
  expect(html).not.toContain("<img/src=x>");
  expect(html).toContain("&lt;img/src=x&gt;");
});

test("a local database sends to the test inbox, never to Resend", async () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:54321");
  const fetch = vi.fn().mockResolvedValue({ ok: true });
  vi.stubGlobal("fetch", fetch);
  await sendEmail("g@test.dev", { subject: "Hi", html: "", text: "" });
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({ To: [{ Email: "g@test.dev" }], Subject: "Hi" });
  expect(send).not.toHaveBeenCalled();
});

test("a live database sends through Resend, and a failure is logged, not thrown", async () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://abc.supabase.co");
  vi.stubEnv("EMAIL_FROM", "stay@hotel.example");
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  send.mockResolvedValueOnce({ error: null });
  await sendEmail("g@test.dev", { subject: "Hi", html: "", text: "" });
  expect(send).toHaveBeenCalledWith(expect.objectContaining({ to: "g@test.dev", from: "Red Dragon Hotel <stay@hotel.example>" }));
  expect(log).not.toHaveBeenCalled();

  send.mockResolvedValueOnce({ error: { message: "bad key" } });
  await sendEmail("g@test.dev", { subject: "Hi", html: "", text: "" });
  send.mockRejectedValueOnce(new Error("offline"));
  await sendEmail("g@test.dev", { subject: "Hi", html: "", text: "" });
  expect(log).toHaveBeenCalledTimes(2);
});
