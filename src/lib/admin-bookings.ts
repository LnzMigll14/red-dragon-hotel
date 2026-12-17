import type { BookingStatus } from "@/lib/booking-status";
import { bookingReference, type Booking } from "@/lib/bookings";
import { createClient } from "@/lib/supabase/server";

// What the front desk sees: the guest's view of a booking, plus who it is for and which room
export type AdminBooking = Booking & { guest: { full_name: string | null }; room: { number: string } };

// Latest stays first. The database returns every guest's bookings to an admin, and only their own to anyone else
export async function getAdminBookings({ status, search }: { status?: BookingStatus; search: string }): Promise<AdminBooking[]> {
  const supabase = await createClient();
  let query = supabase
    .from("bookings")
    .select(
      "id, check_in, check_out, arrival_hour, guests, total_cents, status, payment_method, payment_status, guest:profiles!user_id(full_name), room:rooms(number, type:room_types(slug, name, photos))",
    )
    .order("check_in", { ascending: false })
    .limit(1000); // shortcut: lists and searches the latest 1,000 bookings; add pages and search in SQL beyond that
  if (status) query = query.eq("status", status);
  const { data, error } = await query.overrideTypes<AdminBooking[], { merge: false }>();
  if (error) throw error;

  const words = search.toLowerCase();
  return data.filter(
    (b) => b.guest.full_name?.toLowerCase().includes(words) || bookingReference(b.id).toLowerCase().startsWith(words),
  );
}