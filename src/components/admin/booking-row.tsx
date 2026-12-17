import { formatArrival } from "@/lib/arrival";
import type { AdminBooking } from "@/lib/admin-bookings";
import { NEXT_STATUSES, STATUSES, type BookingStatus } from "@/lib/booking-status";
import { bookingReference } from "@/lib/bookings";
import { formatShortDate } from "@/lib/dates";
import { formatPHP } from "@/lib/money";

const PAYMENT = {
  unpaid: { label: "Unpaid", style: "bg-[#F8E3E1] text-[#8E1018]" },
  paid: { label: "Paid", style: "bg-[#E4EFE7] text-[#2F5A3D]" },
  refunded: { label: "Refunded", style: "bg-[#EFEAE2] text-[#3D3530]" },
};

// The button that moves a booking to each status
const VERB: Partial<Record<BookingStatus, string>> = {
  confirmed: "Confirm",
  checked_in: "Check in",
  checked_out: "Check out",
  cancelled: "Cancel",
};

const button = "min-h-10 cursor-pointer rounded-sm border px-3 text-[13px] font-semibold transition-colors duration-150";
const red = `${button} border-dragon bg-dragon text-white hover:border-ember hover:bg-ember`;
const plain = `${button} border-[#CFC5B5] bg-white hover:border-ink`;

export function BookingRow({ booking }: { booking: AdminBooking }) {
  const status = STATUSES[booking.status];
  const payment = PAYMENT[booking.payment_status];
  const unpaid = booking.payment_status === "unpaid" && booking.status !== "cancelled";
  // A guest can't check out before paying
  const next = NEXT_STATUSES[booking.status].filter((s) => s !== "checked_out" || !unpaid);

  return (
    <tr className="border-t border-line align-middle [&>td]:px-4 [&>td]:py-3">
      <td className="tracking-wide text-ink/80 tabular-nums">{bookingReference(booking.id)}</td>
      <th scope="row" className="px-4 py-3 text-left font-semibold">{booking.guest.full_name}</th>
      <td>
        <span className="font-medium tabular-nums">{booking.room.number}</span>
        <span className="block text-[13px] text-stone">{booking.room.type.name}</span>
      </td>
      <td className="whitespace-nowrap">
        {formatShortDate(booking.check_in)} → {formatShortDate(booking.check_out)}
        {booking.arrival_hour !== null && (
          <span className="block text-[13px] text-stone">Arrives {formatArrival(booking.arrival_hour)}</span>
        )}
      </td>
      <td className="text-right tabular-nums">{formatPHP(booking.total_cents, { whole: true })}</td>
      <td>
        <span className={`rounded-full px-2 py-1 text-xs font-semibold ${payment.style}`}>{payment.label}</span>
      </td>
      <td className="whitespace-nowrap">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span aria-hidden className={`size-2 rounded-full ${status.dot}`} />
          {status.label}
        </span>
      </td>
      <td>
        {/* The buttons start working in the next part */}
        <div className="flex justify-end gap-1.5 whitespace-nowrap">
          {unpaid && <button type="button" className={plain}>Mark paid</button>}
          {next.map((s) => (
            <button key={s} type="button" className={s === "cancelled" ? plain : red}>{VERB[s]}</button>
          ))}
          {!unpaid && next.length === 0 && <span className="text-[13px] text-stone">No further steps</span>}
        </div>
      </td>
    </tr>
  );
}