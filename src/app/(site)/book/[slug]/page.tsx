import { Suspense, ViewTransition } from "react";
import { io } from "next/cache";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { ArrivalField } from "@/components/booking/arrival-field";
import { BookingSteps, StepContent } from "@/components/booking/booking-steps";
import { PriceSummary } from "@/components/booking/price-summary";
import { arrivalHours } from "@/lib/arrival";
import { getGuest } from "@/lib/auth";
import { formatShortDate } from "@/lib/dates";
import { PAYMENT_METHODS } from "@/lib/payment";
import { getRoom } from "@/lib/rooms";
import { parseSearch, stayQuery } from "@/lib/search";
import { BookingForm } from "./booking-form";

export default function BookPage(props: PageProps<"/book/[slug]">) {
  return (
    <StepContent>
      <main className="site-container flex flex-col gap-10 pt-32 pb-24">
        <BookingSteps current={1} />
        {/* The loading line waits 0.8s (longer than the page transition) so a quick load never flashes it */}
        <Suspense
          fallback={
            <p className="min-h-[60svh] text-stone motion-safe:animate-rise motion-safe:[animation-delay:800ms]">
              Loading…
            </p>
          }
        >
          {/* When the form streams in after the page, it arrives the same way the page does */}
          <StepContent>
            <Checkout {...props} />
          </StepContent>
        </Suspense>
      </main>
    </StepContent>
  );
}

async function Checkout({ params, searchParams }: PageProps<"/book/[slug]">) {
  const { slug } = await params;
  const room = await getRoom(slug);
  if (!room) notFound();

  const query = await searchParams;
  await io(); // parseSearch reads today's date, which must happen per request, not once at build
  const search = parseSearch(query);
  // Checkout needs a complete stay that fits the room; anything else goes back to choose again
  if (search.nights === 0 || search.guests > room.capacity)
    redirect(`/rooms/${slug}${stayQuery(search)}`);
  const guest = await getGuest();
  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">
      <BookingForm searchHref={`/rooms${stayQuery(search)}`}>
        <h1 className="font-display text-4xl leading-[1.05] font-semibold md:text-5xl">
          Complete your booking
        </h1>

        <input type="hidden" name="roomTypeId" value={room.id} />
        <input type="hidden" name="checkIn" value={search.checkIn} />
        <input type="hidden" name="checkOut" value={search.checkOut} />
        <input type="hidden" name="guests" value={search.guests} />

        {/* The booking belongs to the account, so there is nothing to type again */}
        <div className="flex flex-col gap-3">
          <h2 className="field-label">Lead guest</h2>
          <p className="text-[17px] wrap-anywhere">
            <strong className="font-semibold">{guest.name}</strong>
            <span className="block text-[15px] text-stone">{guest.email}</span>
          </p>
        </div>

        <ArrivalField hours={arrivalHours(search.checkIn)} />

        <fieldset className="flex flex-col gap-3">
          <legend className="field-label mb-5">Payment</legend>
          {PAYMENT_METHODS.map((method) => {
            const ready = method.value === "pay_at_hotel"; // shortcut: card payment opens with Stripe in Task 7
            return (
              <label
                key={method.value}
                className="flex cursor-pointer gap-4 rounded border-2 border-line bg-white p-5 transition-colors duration-150 has-checked:border-ink has-disabled:cursor-default has-disabled:bg-transparent"
              >
                <input
                  type="radio"
                  name="pay"
                  value={method.value}
                  defaultChecked={ready}
                  disabled={!ready}
                  className="mt-1 size-4 accent-dragon"
                />
                <span className="flex flex-col gap-1">
                  <strong className="font-semibold">{method.title}</strong>
                  <span className="text-sm text-stone">
                    {ready ? method.body : "Coming soon."}
                  </span>
                </span>
              </label>
            );
          })}
        </fieldset>
      </BookingForm>

      <aside
        aria-label="Booking summary"
        className="flex h-fit flex-col overflow-hidden rounded border border-line bg-white lg:sticky lg:top-24"
      >
        <ViewTransition
          name={`room-photo-${room.slug}`}
          share="photo-morph"
          default="none"
        >
          <div className="relative aspect-[16/10]">
            <Image
              src={room.photos[0]}
              alt=""
              fill
              sizes="380px"
              className="object-cover"
            />
          </div>
        </ViewTransition>
        <div className="flex flex-col gap-4 p-6">
          <h2 className="font-display text-[28px] leading-tight font-semibold">
            {room.name}
          </h2>
          <p className="text-[15px] text-stone">
            {formatShortDate(search.checkIn)} →{" "}
            {formatShortDate(search.checkOut)} · {search.guests}{" "}
            {search.guests === 1 ? "guest" : "guests"}
          </p>
          <PriceSummary
            pricePerNight={room.price_per_night_cents}
            nights={search.nights}
          />
        </div>
      </aside>
    </div>
  );
}
