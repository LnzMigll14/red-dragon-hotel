import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { BookingCard } from "@/components/booking/booking-card";
import { AccountTabs } from "@/components/layout/account-tabs";
import { Reveal } from "@/components/ui/reveal";
import { bookingReference, getMyBookings, isUpcoming, type Booking } from "@/lib/bookings";

export const metadata: Metadata = { title: "My bookings" };

export default function MyBookingsPage({ searchParams }: PageProps<"/account/bookings">) {
  return (
    <main className="site-container flex max-w-[1040px] flex-col gap-12 pt-32 pb-24">
      <div className="flex flex-col gap-6">
        <AccountTabs current="/account/bookings" />
        <h1 className="font-display text-4xl leading-[1.02] font-semibold md:text-[56px]">Your stays with us</h1>
      </div>

      {/* The loading line waits 0.8s so a quick load never flashes it */}
      <Suspense fallback={<p className="min-h-[60svh] text-stone motion-safe:animate-rise motion-safe:[animation-delay:800ms]">Loading your stays…</p>}>
        <MyBookings searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function MyBookings({ searchParams }: Pick<PageProps<"/account/bookings">, "searchParams">) {
  const { cancelled } = await searchParams;
  await io(); // "upcoming" depends on today's date, which must be read per request, not once at build
  const bookings = await getMyBookings();

  if (bookings.length === 0)
    return (
      <div className="flex flex-col items-center gap-6 rounded border border-line bg-white px-6 py-16 text-center">
        <p className="text-[17px] text-ink/80">You haven&apos;t booked a stay yet. When you do, it will be waiting here.</p>
        <Link href="/rooms" className="button-primary">Find a room</Link>
      </div>
    );

  // Soonest stay first
  const upcoming = bookings.filter((b) => isUpcoming(b)).sort((a, b) => a.check_in.localeCompare(b.check_in));
  // Most recent first
  const past = bookings.filter((b) => !isUpcoming(b)).sort((a, b) => b.check_in.localeCompare(a.check_in));

  return (
    <>
      {/* Only for a stay that really is theirs and cancelled, so a made-up link shows nothing */}
      {bookings.some((b) => b.status === "cancelled" && bookingReference(b.id) === cancelled) && (
        <p role="status" className="rounded border border-line bg-white px-5 py-4 text-[15px]">
          Booking <strong>{cancelled}</strong> is cancelled. You&apos;ll find it under past and cancelled.
        </p>
      )}
      <BookingList title="Upcoming" bookings={upcoming} empty="Nothing coming up." />
      {past.length > 0 && <BookingList title="Past and cancelled" bookings={past} />}
    </>
  );
}

function BookingList({ title, bookings, empty }: { title: string; bookings: Booking[]; empty?: string }) {
  return (
    <section className="flex flex-col gap-6">
      <h2 className="font-display text-[28px] font-semibold">{title}</h2>
      {bookings.length === 0 && (
        <p className="text-stone">
          {empty} <Link href="/rooms" className="font-medium text-ink underline underline-offset-4">Find a room</Link>
        </p>
      )}
      {bookings.length > 0 && (
        <ul className="flex flex-col gap-6">
          {bookings.map((booking) => (
            <li key={booking.id}>
              <Reveal>
                <BookingCard booking={booking} />
              </Reveal>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
