import type { BookingStatus } from "@/lib/booking-status";
import { bookingReference, type Booking } from "@/lib/bookings";

// What the front desk sees: the guest's view of a booking, plus who it is for and which room
export type AdminBooking = Booking & { guest: { full_name: string | null }; room: { number: string } };

// shortcut: made-up bookings, so the page can be designed first; the database replaces them in the next part
const mock = (
  id: string, name: string, number: string, room: string, check_in: string, check_out: string, arrival_hour: number | null,
  pesos: number, status: BookingStatus, payment_status: Booking["payment_status"],
): AdminBooking => ({
  id, check_in, check_out, arrival_hour, guests: 2, total_cents: pesos * 100, status, payment_method: "pay_at_hotel", payment_status,
  guest: { full_name: name },
  room: { number, type: { slug: "", name: room, photos: [] } },
});

const BOOKINGS = [
  mock("8f3b2c11", "Ana Villanueva", "401", "Dragon Suite", "2026-12-17", "2026-12-20", 15, 36000, "confirmed", "paid"),
  mock("41e02b7a", "Kenji Mori", "201", "Deluxe", "2026-12-17", "2026-12-19", 18, 8000, "confirmed", "unpaid"),
  mock("6bd3fa90", "Hannah Cruz", "202", "Deluxe", "2026-12-14", "2026-12-17", null, 12000, "checked_in", "unpaid"),
  mock("3b08ff42", "Liam Santos", "101", "Standard", "2026-12-15", "2026-12-17", 14, 5000, "checked_in", "paid"),
  mock("9a72e65d", "Bea Navarro", "301", "Family", "2026-12-24", "2026-12-28", null, 24000, "pending", "unpaid"),
  mock("7ce4a608", "Sofia Tan", "302", "Family", "2026-12-12", "2026-12-16", 20, 24000, "checked_out", "paid"),
  mock("c81b1ce3", "Daniel Ong", "102", "Standard", "2026-12-20", "2026-12-22", null, 5000, "cancelled", "refunded"),
];

export async function getAdminBookings({ status, search }: { status?: BookingStatus; search: string }): Promise<AdminBooking[]> {
  const words = search.toLowerCase();
  return BOOKINGS.filter(
    (b) =>
      (!status || b.status === status) &&
      (b.guest.full_name?.toLowerCase().includes(words) || bookingReference(b.id).toLowerCase().startsWith(words)),
  );
}