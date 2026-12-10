import { Suspense } from "react";
import { io } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BookingSteps } from "@/components/booking/booking-steps";
import { formatLongDate } from "@/lib/dates";
import { HOTEL } from "@/lib/hotel";
import { formatPHP } from "@/lib/money";
import { PAYMENT_METHODS } from "@/lib/payment";
import { ROOM_TYPES } from "@/lib/rooms";
import { parseSearch } from "@/lib/search";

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

// shortcut: rebuilt from the URL; Task 6 loads the saved booking by id instead
async function Confirmation({ searchParams }: Pick<PageProps<"/book/confirmed">, "searchParams">) {
  const params = await searchParams;
  await io(); // parseSearch reads today's date, which must happen per request, not once at build
  const room = ROOM_TYPES.find((r) => r.slug === params.room);
  const method = PAYMENT_METHODS.find((m) => m.value === params.pay);
  const search = parseSearch(params);
  if (!room || !method || search.nights === 0) redirect("/rooms");

  const rows = [
    ["Room", room.name],
    ["Arrive", `${formatLongDate(search.checkIn)}, from ${HOTEL.checkIn}`],
    ["Leave", `${formatLongDate(search.checkOut)}, by ${HOTEL.checkOut}`],
    ["Guests", String(search.guests)],
    ["Payment", method.confirmed],
    ["Total", formatPHP(room.price_per_night_cents * search.nights, { whole: true })],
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
      {/* shortcut: fake reference; Task 6 shows the first 8 characters of the booking id */}
      <p className="text-[17px] text-ink/80 motion-safe:animate-rise motion-safe:[animation-delay:590ms]">
        We&apos;ve emailed your confirmation. Your booking reference is <strong className="text-ink">RD-DEMO01</strong>.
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