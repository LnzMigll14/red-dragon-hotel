import { Suspense, ViewTransition } from "react";
import { io } from "next/cache";
import Form from "next/form";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { BookingSteps, StepContent } from "@/components/booking/booking-steps";
import { SubmitButton } from "@/components/ui/submit-button";
import { PriceSummary } from "@/components/booking/price-summary";
import { TextField } from "@/components/ui/text-field";
import { formatShortDate } from "@/lib/dates";
import { PAYMENT_METHODS } from "@/lib/payment";
import { ROOM_TYPES } from "@/lib/rooms";
import { parseSearch, stayQuery } from "@/lib/search";

export default function BookPage(props: PageProps<"/book/[slug]">) {
  return (
    <StepContent>
      <main className="site-container flex flex-col gap-10 pt-32 pb-24">
        <BookingSteps current={1} />
        {/* The loading line waits 0.8s (longer than the page transition) so a quick load never flashes it */}
        <Suspense fallback={<p className="min-h-[60svh] text-stone motion-safe:animate-rise motion-safe:[animation-delay:800ms]">Loading…</p>}>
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
  const room = ROOM_TYPES.find((r) => r.slug === slug);
  if (!room) notFound();

  const query = await searchParams;
  await io(); // parseSearch reads today's date, which must happen per request, not once at build
  const search = parseSearch(query);
  // Checkout needs a complete stay that fits the room; anything else goes back to choose again
  if (search.nights === 0 || search.guests > room.capacity) redirect(`/rooms/${slug}${stayQuery(search)}`);

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">
      {/* shortcut: a GET to a mock confirmation; Task 6 swaps this for the createBooking server action */}
      <Form action="/book/confirmed" className="flex flex-col gap-10">
        <h1 className="font-display text-4xl leading-[1.05] font-semibold md:text-5xl">
          Who&apos;s staying, and how you&apos;d like to pay
        </h1>

        <input type="hidden" name="room" value={room.slug} />
        <input type="hidden" name="checkIn" value={search.checkIn} />
        <input type="hidden" name="checkOut" value={search.checkOut} />
        <input type="hidden" name="guests" value={search.guests} />

        <fieldset className="flex flex-col gap-5">
          <legend className="field-label mb-5">Lead guest</legend>
          {/* shortcut: no name= yet, so a guest's details never end up in the URL; Task 6 adds name= when this posts to the server */}
          <TextField
            label="Full name"
            required
            minLength={2}
            autoComplete="name"
            error="Enter the name on your ID so the front desk can greet you."
          />
          <TextField
            label="Email for your confirmation"
            required
            type="email"
            autoComplete="email"
            error="Enter an email like name@example.com."
          />
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="field-label mb-5">Payment</legend>
          {PAYMENT_METHODS.map((method, i) => (
            <label
              key={method.value}
              className="flex cursor-pointer gap-4 rounded border-2 border-line bg-white p-5 transition-colors duration-150 has-checked:border-ink"
            >
              <input type="radio" name="pay" value={method.value} defaultChecked={i === 0} className="mt-1 size-4 accent-dragon" />
              <span className="flex flex-col gap-1">
                <strong className="font-semibold">{method.title}</strong>
                <span className="text-sm text-stone">{method.body}</span>
              </span>
            </label>
          ))}
        </fieldset>

        <SubmitButton pendingLabel="Confirming your booking">Confirm booking</SubmitButton>
      </Form>

      <aside aria-label="Booking summary" className="flex h-fit flex-col overflow-hidden rounded border border-line bg-white lg:sticky lg:top-24">
        <ViewTransition name={`room-photo-${room.slug}`} share="photo-morph" default="none">
          <div className="relative aspect-[16/10]">
            <Image src={room.photo} alt="" fill sizes="380px" className="object-cover" />
          </div>
        </ViewTransition>
        <div className="flex flex-col gap-4 p-6">
          <h2 className="font-display text-[28px] leading-tight font-semibold">{room.name}</h2>
          <p className="text-[15px] text-stone">
            {formatShortDate(search.checkIn)} → {formatShortDate(search.checkOut)} · {search.guests}{" "}
            {search.guests === 1 ? "guest" : "guests"}
          </p>
          <PriceSummary pricePerNight={room.price_per_night_cents} nights={search.nights} />
        </div>
      </aside>
    </div>
  );
}
