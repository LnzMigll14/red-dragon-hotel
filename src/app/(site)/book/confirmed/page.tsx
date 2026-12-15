import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BookingSteps } from "@/components/booking/booking-steps";
import { getGuest } from "@/lib/auth";
import { formatLongDate } from "@/lib/dates";
import { HOTEL } from "@/lib/hotel";
import { formatPHP } from "@/lib/money";
import { arrivalLabel, bookingReference, getBooking, paymentLabel } from "@/lib/bookings";

export default function ConfirmedPage({ searchParams }: PageProps<"/book/confirmed">) {
  return (
    <main className="site-container mx-auto flex max-w-[560px] flex-col items-center gap-6 pt-32 pb-24 text-center">
      <BookingSteps current={2} />
      {/* The loading line waits 0.8s (longer than the page transition) so a quick load never flashes it */}
      <Suspense fallback={<p className="min-h-[60svh] text-stone motion-safe:animate-rise motion-safe:[animation-delay:800ms]">Loading…</p>}>
        <Confirmation searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Confirmation({ searchParams }: Pick<PageProps<"/book/confirmed">, "searchParams">) {
  const { id } = await searchParams;
  const booking = await getBooking(String(id));
  if (booking?.status !== "confirmed") redirect("/account/bookings"); // not theirs, or cancelled since

  const { email } = await getGuest();

  const rows = [
    ["Room", booking.room.type.name],
    ["Arrive", arrivalLabel(booking)],
    ["Leave", `${formatLongDate(booking.check_out)}, by ${HOTEL.checkOut}`],
    ["Guests", String(booking.guests)],
    ["Payment", paymentLabel(booking)],
    ["Total", formatPHP(booking.total_cents, { whole: true })],
  ];

  return (
    // The moment the booking lands: the ring draws, the check is ticked, then the details settle in
    <div className="flex w-full flex-col items-center gap-6">
      <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden className="mt-6">
        <circle cx="36" cy="36" r="34" pathLength={1} fill="none" stroke="#B3131C" strokeWidth="2" className="origin-center -rotate-90 [stroke-dasharray:1_2] motion-safe:animate-draw" />
        <path
          d="M22 37 L32 47 L51 27"
          pathLength={1}
          fill="none"
          stroke="#B3131C"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="[stroke-dasharray:1_2] motion-safe:animate-tick"
        />
      </svg>
      <p className="eyebrow text-dragon motion-safe:animate-rise motion-safe:[animation-delay:450ms]">Booking confirmed</p>
      <h1 className="font-display text-4xl leading-[1.05] font-semibold motion-safe:animate-rise motion-safe:[animation-delay:520ms] md:text-5xl">
        Your room is waiting
      </h1>
      <p className="text-[17px] text-ink/80 motion-safe:animate-rise motion-safe:[animation-delay:590ms]">
        Your booking reference is <strong className="text-ink">{bookingReference(booking.id)}</strong>.
        <span className="mt-1 block text-[15px] text-stone wrap-anywhere">We&apos;re emailing the details to {email}.</span>
      </p>

      <dl className="w-full divide-y divide-line border-y border-line text-left">
        {rows.map(([label, value], i) => (
          <div
            key={label}
            style={{ animationDelay: `${660 + i * 40}ms` }}
            className="flex justify-between gap-6 py-3.5 text-[15px] motion-safe:animate-rise"
          >
            <dt className="text-stone">{label}</dt>
            <dd className="text-right font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap justify-center gap-3 motion-safe:animate-rise motion-safe:[animation-delay:950ms]">
        <Link href="/account/bookings" className="button-primary">View my bookings</Link>
        <Link href="/" className="inline-flex min-h-12 items-center rounded-sm border border-ink px-7 font-semibold">
          Back to the hotel
        </Link>
      </div>
    </div>
  );
}
