import { z } from "zod";
import { formatArrival } from "@/lib/arrival";
import { formatLongDate, todayISO } from "@/lib/dates";
import { HOTEL } from "@/lib/hotel";
import { createClient } from "@/lib/supabase/server";

export type Booking = {
  id: string;
  check_in: string;
  check_out: string;
  arrival_hour: number | null; // 15 = between 3 and 4 PM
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

export const arrivalLabel = (b: Booking) =>
  `${formatLongDate(b.check_in)}, ${b.arrival_hour === null ? `from ${HOTEL.checkIn}` : formatArrival(b.arrival_hour)}`;

export function paymentLabel(b: Booking) {
  if (b.payment_status === "refunded") return "Refunded";
  if (b.payment_status === "paid") return "Paid";
  if (b.status === "cancelled") return "Nothing to pay";
  return b.payment_method === "pay_at_hotel" ? "Pay at the front desk" : "Waiting for payment";
}

const FIELDS =
  "id, check_in, check_out, arrival_hour, guests, total_cents, status, payment_method, payment_status, room:rooms(type:room_types(slug, name, photos))";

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

// The guest's own stays
export async function getMyBookings(): Promise<Booking[]> {
  const supabase = await createClient();
  const { data: session } = await supabase.auth.getClaims();
  if (!session) return [];
  const { data, error } = await supabase
    .from("bookings")
    .select(FIELDS)
    .eq("user_id", session.claims.sub) // an admin can read every booking, so ask for their own
    .overrideTypes<Booking[], { merge: false }>();
  if (error) throw error;
  return data;
}
