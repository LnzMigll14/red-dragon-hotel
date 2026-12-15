import Image from "next/image";
import Link from "next/link";
import { outlineButton } from "@/components/ui/error-screen";
import { bookingReference, canCancel, paymentLabel, type Booking } from "@/lib/bookings";
import { formatLongDate } from "@/lib/dates";
import { HOTEL } from "@/lib/hotel";
import { formatPHP } from "@/lib/money";

const STATUS = {
  pending: { label: "Awaiting payment", style: "border-dragon text-dragon" },
  confirmed: { label: "Confirmed", style: "border-ink bg-ink text-ivory" },
  checked_in: { label: "Checked in", style: "border-dragon bg-dragon text-white" },
  checked_out: { label: "Completed", style: "border-line text-stone" },
  cancelled: { label: "Cancelled", style: "border-line text-stone" },
};

export function BookingCard({ booking }: { booking: Booking }) {
  const { type } = booking.room;
  const status = STATUS[booking.status];
  const rows = [
    ["Arrive", `${formatLongDate(booking.check_in)}, from ${HOTEL.checkIn}`],
    ["Leave", `${formatLongDate(booking.check_out)}, by ${HOTEL.checkOut}`],
    ["Guests", String(booking.guests)],
    ["Payment", paymentLabel(booking)],
  ];

  return (
    <article className="grid overflow-hidden rounded border border-line bg-white md:grid-cols-[300px_minmax(0,1fr)]">
      <div className="relative aspect-[16/10] bg-line md:aspect-auto">
        <Image src={type.photos[0]} alt="" fill sizes="(min-width: 768px) 300px, 100vw" className="object-cover" />
      </div>

      <div className="flex flex-col gap-5 p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className={`rounded-sm border px-2.5 py-1 text-[13px] font-semibold ${status.style}`}>{status.label}</span>
          <span className="text-[13px] text-stone">
            Reference <strong className="font-semibold text-ink">{bookingReference(booking.id)}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h3 className="font-display text-[32px] leading-tight font-semibold">
            <Link href={`/rooms/${type.slug}`} className="underline-offset-4 hover:underline">
              {type.name}
            </Link>
          </h3>
          <p className="text-xl font-semibold">{formatPHP(booking.total_cents, { whole: true })}</p>
        </div>

        <dl className="divide-y divide-line border-y border-line text-[15px]">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-6 py-2.5">
              <dt className="text-stone">{label}</dt>
              <dd className="text-right">{value}</dd>
            </div>
          ))}
        </dl>

        {canCancel(booking) && (
          // <details> asks "are you sure?" without any JavaScript
          <details className="group">
            <summary className="w-fit cursor-pointer list-none py-1 text-sm font-medium underline underline-offset-4 [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">Cancel booking</span>
              <span className="hidden group-open:inline">Keep booking</span>
              <span className="sr-only">, {type.name}</span>
            </summary>
            <div className="mt-4 flex flex-col items-start gap-4 rounded bg-parchment p-5">
              <p className="text-[15px]">
                Your room goes back on sale straight away, and this can&apos;t be undone.
                {booking.payment_status === "paid" && " We'll refund your payment in full."}
              </p>
              {/* shortcut: does nothing yet; a later part turns this into a form that calls cancel_booking */}
              <button type="button" className={`${outlineButton} cursor-pointer`}>
                Yes, cancel it
              </button>
            </div>
          </details>
        )}
      </div>
    </article>
  );
}