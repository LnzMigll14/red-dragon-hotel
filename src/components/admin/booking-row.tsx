import { BookingActions } from "@/components/admin/booking-actions";
import { formatArrival } from "@/lib/arrival";
import type { AdminBooking } from "@/lib/admin-bookings";
import { NEXT_STATUSES, STATUSES } from "@/lib/booking-status";
import { bookingReference } from "@/lib/bookings";
import { formatShortDate, todayISO } from "@/lib/dates";
import { formatPHP } from "@/lib/money";

const PAYMENT = {
  unpaid: { label: "Unpaid", style: "bg-[#F8E3E1] text-[#8E1018]" },
  paid: { label: "Paid", style: "bg-[#E4EFE7] text-[#2F5A3D]" },
  refunded: { label: "Refunded", style: "bg-[#EFEAE2] text-[#3D3530]" },
};

export function BookingRow({ booking }: { booking: AdminBooking }) {
  const status = STATUSES[booking.status];
  const payment = PAYMENT[booking.payment_status];
  const guest = booking.guest.full_name ?? "Unnamed guest";
  const unpaid = booking.payment_status === "unpaid" && booking.status !== "cancelled";
  const next = NEXT_STATUSES[booking.status].filter((step) => {
    if (step === "checked_in") return booking.check_in <= todayISO(); // not before the day they arrive
    if (step === "checked_out") return !unpaid; // pay before you leave
    return true;
  });

  return (
    <tr className="border-t border-line align-middle [&>td]:px-4 [&>td]:py-3">
      <td className="tracking-wide text-ink/80 tabular-nums">{bookingReference(booking.id)}</td>
      <th scope="row" className="px-4 py-3 text-left font-semibold">{guest}</th>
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
      <td className="text-right">
        {unpaid || next.length > 0 ? (
          <BookingActions bookingId={booking.id} guest={guest} unpaid={unpaid} next={next} />
        ) : (
          <span className="text-[13px] text-stone">No further steps</span>
        )}
      </td>
    </tr>
  );
}