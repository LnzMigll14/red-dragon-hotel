import { Reveal } from "@/components/ui/reveal";
import { HOTEL } from "@/lib/hotel";

const FACTS = [
  { title: "Arrivals", text: `Check-in from ${HOTEL.checkIn}, check-out by ${HOTEL.checkOut}.` },
  { title: "Front desk", text: `Open day and night. Write to ${HOTEL.email}.` },
];

export function FindUs() {
  return (
    <section id="visit" aria-labelledby="find-us-heading" className="site-container flex scroll-mt-24 flex-col gap-9 py-24 md:py-32">
      <p className="eyebrow text-dragon">Find us</p>

      <h2
        id="find-us-heading"
        className="font-display text-5xl leading-[0.95] font-semibold tracking-[-0.015em] md:text-7xl lg:text-[104px]"
      >
        <Reveal as="span" className="block">
          {HOTEL.street},
        </Reveal>
        <Reveal as="span" delay={0.12} className="block text-dragon">
          {HOTEL.district}
        </Reveal>
      </h2>

      <div className="flex flex-wrap items-center gap-x-12 gap-y-8 border-t border-ink/15 pt-7 text-base leading-relaxed text-ink/80">
        {FACTS.map((fact) => (
          <p key={fact.title} className="max-w-[300px]">
            <strong className="font-semibold text-ink">{fact.title}</strong>
            <br />
            {fact.text}
          </p>
        ))}
        {/* shortcut: placeholder until the address is decided, then link to a Google Maps search for it */}
        <a
          href="#visit"
          className="rounded-sm border border-ink px-6 py-3.5 text-[15px] font-semibold text-ink transition-[background-color,color,scale] duration-150 ease-out-strong hover:bg-ink hover:text-ivory active:scale-[0.97]"
        >
          Get directions
        </a>
      </div>
    </section>
  );
}
