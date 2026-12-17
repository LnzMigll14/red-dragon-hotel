"use client";

import { useActionState } from "react";
import { updateBooking } from "@/app/admin/bookings/actions";
import type { BookingStatus } from "@/lib/booking-status";

// The button that moves a booking to each status
const VERB: Partial<Record<BookingStatus, string>> = {
  confirmed: "Confirm",
  checked_in: "Check in",
  checked_out: "Check out",
  cancelled: "Cancel",
};

const button =
  "min-h-10 cursor-pointer rounded-sm border px-3 text-[13px] font-semibold transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50";
const red = `${button} border-dragon bg-dragon text-white hover:border-ember hover:bg-ember`;
const plain = `${button} border-[#CFC5B5] bg-white hover:border-ink`;

type Props = { bookingId: string; guest: string; unpaid: boolean; next: BookingStatus[] };

export function BookingActions({ bookingId, guest, unpaid, next }: Props) {
  const [error, action, pending] = useActionState(updateBooking, null);

  // Cancelling can't be undone, so ask first
  const confirmCancel = (event: React.MouseEvent) => {
    if (!window.confirm(`Cancel the booking for ${guest}? They'll get an email, and this can't be undone.`)) event.preventDefault();
  };

  return (
    <form action={action} className="flex flex-col items-end gap-1.5">
      <input type="hidden" name="bookingId" value={bookingId} />
      <div className="flex gap-1.5 whitespace-nowrap">
        {unpaid && (
          <button name="step" value="paid" disabled={pending} className={plain}>Mark paid</button>
        )}
        {next.map((status) => (
          <button
            key={status}
            name="step"
            value={status}
            disabled={pending}
            onClick={status === "cancelled" ? confirmCancel : undefined}
            className={status === "cancelled" ? plain : red}
          >
            {VERB[status]}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="max-w-[240px] text-right text-[13px] font-medium text-dragon">{error}</p>}
    </form>
  );
}