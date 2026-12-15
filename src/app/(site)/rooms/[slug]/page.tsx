import { Suspense, ViewTransition } from "react";
import { io } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingSteps, StepContent } from "@/components/booking/booking-steps";
import { PriceSummary } from "@/components/booking/price-summary";
import { formatShortDate } from "@/lib/dates";
import { HOTEL_PHOTOS } from "@/lib/hotel";
import { formatPHP } from "@/lib/money";
import { getAvailableRooms, getRoom } from "@/lib/rooms";
import { parseSearch, stayQuery } from "@/lib/search";

export default function RoomPage(props: PageProps<"/rooms/[slug]">) {
  return (
    <StepContent>
      <main className="site-container flex flex-col gap-10 pt-32 pb-24">
        <BookingSteps current={0} />
        {/* The loading line waits 0.8s (longer than the page transition) so a quick load never flashes it */}
        <Suspense fallback={<p className="min-h-[60svh] text-stone motion-safe:animate-rise motion-safe:[animation-delay:800ms]">Loading room…</p>}>
          {/* When the room streams in after the page, it arrives the same way the page does */}
          <StepContent>
            <RoomDetail {...props} />
          </StepContent>
        </Suspense>
      </main>
    </StepContent>
  );
}

async function RoomDetail({ params, searchParams }: PageProps<"/rooms/[slug]">) {
  const { slug } = await params;
  const room = await getRoom(slug);
  if (!room) notFound();

  const query = await searchParams;
  await io(); // parseSearch reads today's date, which must happen per request, not once at build
  const search = parseSearch(query);
  const fits = search.guests <= room.capacity;
  const soldOut = search.nights > 0 && fits && !(await getAvailableRooms(search)).some((r) => r.id === room.id);
  const canReserve = search.nights > 0 && fits && !soldOut;

  return (
    <div className="flex flex-col gap-10">
      <div className="grid gap-3 md:h-[480px] md:grid-cols-[2fr_1fr] md:grid-rows-2">
        {/* Same name as the room card's photo and the checkout summary's: the photo glides between them */}
        <ViewTransition name={`room-photo-${room.slug}`} share="photo-morph" default="none">
          <div className="relative aspect-[4/3] overflow-hidden rounded md:row-span-2 md:aspect-auto">
            <Image src={room.photos[0]} alt={`The ${room.name}`} fill preload sizes="(min-width: 768px) 66vw, 100vw" className="object-cover" />
          </div>
        </ViewTransition>
        {HOTEL_PHOTOS.slice(0, 2).map((photo) => (
          <div key={photo.src} className="relative hidden overflow-hidden rounded md:block">
            <Image src={photo.src} alt={photo.alt} fill sizes="33vw" className="object-cover" />
          </div>
        ))}
      </div>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex flex-col gap-6">
          <p className="eyebrow text-dragon">Up to {room.capacity} guests</p>
          <h1 className="font-display text-4xl leading-[1.02] font-semibold md:text-[56px]">{room.name}</h1>
          <p className="max-w-[60ch] text-[17px] leading-relaxed text-ink/80">{room.description}</p>
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {room.amenities.map((item) => (
              <li key={item} className="border-t border-line py-3 text-[15px]">{item}</li>
            ))}
          </ul>
        </div>

        <aside aria-label="Your stay" className="flex h-fit flex-col gap-5 rounded border border-line bg-white p-6 lg:sticky lg:top-24">
          <p>
            <strong className="text-2xl font-semibold">{formatPHP(room.price_per_night_cents, { whole: true })}</strong>{" "}
            <span className="text-stone">/ night</span>
          </p>

          {canReserve ? (
            <>
              <p className="text-[15px]">
                {formatShortDate(search.checkIn)} – {formatShortDate(search.checkOut)} · {search.guests}{" "}
                {search.guests === 1 ? "guest" : "guests"}
              </p>
              <PriceSummary pricePerNight={room.price_per_night_cents} nights={search.nights} />
              <Link href={`/book/${room.slug}${stayQuery(search)}`} className="button-primary">
                Reserve this room
              </Link>
              <p className="text-center text-[13px] text-stone">
                You won&apos;t be charged yet. Free cancellation until the day before you arrive.
              </p>
            </>
          ) : (
            <>
              <p className="text-[15px] text-stone">
                {soldOut
                  ? "Sold out for those dates. Try other dates or another room."
                  : fits
                    ? "Choose your dates to see the total."
                    : `This room sleeps up to ${room.capacity}. Try a larger room.`}
              </p>
              <Link href={`/rooms${stayQuery(search)}`} className="button-primary">
                {soldOut ? "See available rooms" : fits ? "Check dates" : "See rooms that fit"}
              </Link>
            </>
          )}

          {canReserve && (
            <Link href={`/rooms${stayQuery(search)}`} className="text-center text-sm underline-offset-4 hover:underline">
              Change dates
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}
