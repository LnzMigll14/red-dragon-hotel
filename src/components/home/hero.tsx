import Image from "next/image";
import { SearchForm } from "./search-form";

export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="relative isolate flex min-h-svh items-end overflow-hidden bg-ink">
      <Image
        src="/images/hero-lobby.webp"
        alt="The hotel's grand lobby: a long marble hall under crystal chandeliers, lined with palms and gilded columns"
        fill
        sizes="100vw"
        preload
        fetchPriority="high"
        className="-z-10 object-cover object-[50%_40%] motion-safe:animate-settle"
      />
      {/* Two scrims keep the white text readable: one darkens the bottom, the other the left where the text sits */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink/95 via-ink/60 via-50% to-ink/30" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-ink/60 via-ink/20 via-60% to-transparent" />

      <div className="mx-auto flex w-full max-w-[1296px] flex-col gap-7 px-6 pb-14 pt-32 text-ivory md:px-8">
        {/* shortcut: add the district and city here once the location is decided */}
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#E9C9A0] motion-safe:animate-rise [animation-delay:120ms]">
          Red Dragon Hotel
        </p>
        <h1
          id="hero-heading"
          className="max-w-[820px] text-balance font-display text-5xl font-semibold leading-[0.98] tracking-[-0.01em] md:text-7xl lg:text-[80px] motion-safe:animate-rise [animation-delay:200ms]"
        >
          Rooms and suites with a sense of occasion
        </h1>
        <p className="max-w-[620px] text-lg text-ivory/85 motion-safe:animate-rise [animation-delay:300ms]">
          From ₱2,500 a night. Free cancellation until the day before you arrive.
        </p>
        <div className="motion-safe:animate-rise [animation-delay:420ms]">
          <SearchForm />
        </div>
      </div>
    </section>
  );
}