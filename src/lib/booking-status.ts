import type { Booking } from "@/lib/bookings";

export type BookingStatus = Booking["status"];

// What the front desk reads. The colour is the small dot beside it
export const STATUSES: Record<BookingStatus, { label: string; dot: string }> = {
  pending: { label: "Pending", dot: "bg-[#C08A2E]" },
  confirmed: { label: "Confirmed", dot: "bg-[#2F7A4A]" },
  checked_in: { label: "Checked in", dot: "bg-ink" },
  checked_out: { label: "Checked out", dot: "bg-[#9C938A]" },
  cancelled: { label: "Cancelled", dot: "bg-dragon" },
};

// Where each booking can go next. This only picks the buttons: the database has the final say
export const NEXT_STATUSES: Record<BookingStatus, BookingStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["checked_in", "cancelled"],
  checked_in: ["checked_out"],
  checked_out: [],
  cancelled: [],
};