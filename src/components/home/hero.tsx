import Image from "next/image";
import { SearchForm } from "@/components/booking/search-form";
import { DarkBehindNav } from "@/components/layout/dark-behind-nav";

export function Hero() {
  return (
    // z-10 keeps the date picker's phone sheet above the sections that follow
    <section
      aria-labelledby="hero-heading"
      className="group/hero relative isolate z-10 flex min-h-svh items-end overflow-hidden bg-ink"
    >
      <Image
        src="/images/hero-lobby-dusk.webp"
        alt="The hotel's grand lobby at dusk: a long marble hall of dark columns with gilded tops under crystal chandeliers, with red velvet armchairs and palms"
        fill
        sizes="100vw"
        preload
        fetchPriority="high"
        className="-z-10 object-cover object-[72%_40%] motion-safe:animate-settle md:object-[50%_40%]"
      />
      {/* Two scrims keep the white text readable: one darkens the bottom, the other the left where the text sits */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink/90 via-ink/35 via-45% to-transparent" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-ink/50 via-transparent via-50% to-transparent" />

      <DarkBehindNav />

      <div className="site-container flex flex-col gap-7 pt-32 pb-14 text-ivory">
        {/* The copy steps back while the date picker is open, so the calendar doesn't cut words in half */}
        <div className="flex flex-col gap-7 transition-opacity duration-300 ease-out-strong group-has-[[data-picker=open]]/hero:opacity-0">
          {/* shortcut: add the district and city here once the location is decided */}
          <p className="eyebrow text-[#E9C9A0] motion-safe:animate-rise motion-safe:[animation-delay:120ms]">Red Dragon Hotel</p>
          <h1
            id="hero-heading"
            className="max-w-[820px] font-display text-5xl leading-[0.98] font-semibold tracking-[-0.01em] text-balance motion-safe:animate-rise motion-safe:[animation-delay:200ms] md:text-7xl lg:text-[80px]"
          >
            Rooms and suites with a sense of occasion
          </h1>
          <p className="max-w-[620px] text-lg text-ivory/85 motion-safe:animate-rise motion-safe:[animation-delay:300ms]">
            From ₱2,500 a night. Free cancellation until the day before you arrive.
          </p>
        </div>
        <div className="motion-safe:animate-rise motion-safe:[animation-delay:420ms]">
          <SearchForm />
        </div>
      </div>
    </section>
  );
}
