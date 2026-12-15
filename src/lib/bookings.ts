import { z } from "zod";
import { addDays, todayISO } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";

export type Booking = {
  id: string;
  check_in: string;
  check_out: string;
  guests: number;
  total_cents: number;
  status: "pending" | "confirmed" | "checked_in" | "checked_out" | "cancelled";
  payment_method: "online" | "pay_at_hotel";
  payment_status: "unpaid" | "paid" | "refunded";
  room: { type: { slug: string; name: string; photos: string[] } };
}

// Still ahead, or happening now
export const isUpcoming = (b: Booking, today = todayISO()) =>
  ["pending", "confirmed", "checked_in"].includes(b.status) && b.check_out >= today;

// The same rule as cancel_booking() in the database, which has the final say
export const canCancel = (b: Booking, today = todayISO()) =>
  ["pending", "confirmed"].includes(b.status) && b.check_in > today;

// What a guest quotes at the front desk
export const bookingReference = (id: string) => id.slice(0, 8).toUpperCase();

export function paymentLabel(b: Booking) {
  if (b.payment_status === "refunded") return "Refunded";
  if (b.payment_status === "paid") return "Paid";
  if (b.status === "cancelled") return "Nothing to pay";
  return b.payment_method === "pay_at_hotel" ? "Pay at the front desk" : "Waiting for payment";
}


const FIELDS =
  "id, check_in, check_out, guests, total_cents, status, payment_method, payment_status, room:rooms(type:room_types(slug, name, photos))";

// null when there is no such booking, or it belongs to someone else: the database hides other guests' rows
export async function getBooking(id: string): Promise<Booking | null> {
  if (!z.uuid().safeParse(id).success) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select(FIELDS)
    .eq("id", id)
    .maybeSingle()
    .overrideTypes<Booking, { merge: false }>();
  if (error) throw error;
  return data;
}

// shortcut: mock stays, dated from today; the next part selects the guest's own bookings from Supabase
export async function getMyBookings(): Promise<Booking[]> {
  const day = (n: number) => addDays(todayISO(), n);
  const room = (slug: string, name: string) => ({ type: { slug, name, photos: [`/images/rooms/${slug}.webp`] } });
  return [
    { id: "3f9a1c20-0000-4000-8000-000000000001", check_in: day(12), check_out: day(14), guests: 2, total_cents: 2400000, status: "confirmed", payment_method: "pay_at_hotel", payment_status: "unpaid", room: room("dragon-suite", "Dragon Suite") },
    { id: "b27e84d1-0000-4000-8000-000000000002", check_in: day(40), check_out: day(43), guests: 4, total_cents: 1800000, status: "confirmed", payment_method: "online", payment_status: "paid", room: room("family", "Family") },
    { id: "5c01d9ef-0000-4000-8000-000000000003", check_in: day(-30), check_out: day(-29), guests: 1, total_cents: 250000, status: "checked_out", payment_method: "pay_at_hotel", payment_status: "paid", room: room("standard", "Standard") },
    { id: "e8d3307a-0000-4000-8000-000000000004", check_in: day(5), check_out: day(8), guests: 2, total_cents: 1200000, status: "cancelled", payment_method: "online", payment_status: "refunded", room: room("deluxe", "Deluxe") },
  ];
}