import Image from "next/image";
import { Reveal, RevealImage } from "@/components/ui/reveal";

const FACTS = [
  "Breakfast included",
  "Check-in from 2:00 PM",
  "Lobby lounge & bar",
  "Pay online or at the desk",
];

const photo = "relative overflow-hidden rounded";

export function TheHotel() {
  return (
    <section
      id="hotel"
      aria-labelledby="hotel-heading"
      className="scroll-mt-24 bg-parchment"
    >
      <div className="mx-auto grid max-w-[1296px] items-center gap-14 px-6 py-24 md:px-8 md:py-30 lg:grid-cols-2">
        <Reveal className="flex max-w-[480px] flex-col gap-6">
          <p className="text-xs uppercase font-semibold tracking-[0.3em] text-dragon">
            The hotel
          </p>
          <h2
            id="hotel-heading"
            className="text-balance font-display text-4xl font-semibold leading-[1.02] md:text-[56px]"
          >
            A lounge for slow afternoons, a bath for long evenings
          </h2>
          <p className="text-[17px] leading-relaxed text-ink/80">
            Tea in the lobby lounge, breakfast by the window, and suites with
            deep marble tubs. Everything is close by, and nothing is rushed.
          </p>

          <ul className="mt-2 grid grid-cols-2 gap-x-6 gap-y-3.5 text-[15px]">
            {FACTS.map((fact) => (
              <li
                key={fact}
                className="flex items-start gap-3 border-t border-ink/15"
              >
                {fact}
              </li>
            ))}
          </ul>
        </Reveal>

        <div className="grid grid-cols-2 grid-rows-[180px_180px] gap-3 md:grid-rows-[220px_220px] md:gap-4">
          <RevealImage className={`${photo} row-span-2`}>
            <Image
              src="/images/lounge.png"
              alt="Lobby lounge with deep armchairs around low tables, a fireplace and lit display cabinets"
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="object-cover"
            />
          </RevealImage>
          <RevealImage className={photo} delay={0.15}>
            <Image
              src="/images/bath.png"
              alt="Marble bathroom with a freestanding tub under warm wall lamps"
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="object-cover"
            />
          </RevealImage>
          <RevealImage className={photo} delay={0.3}>
            <Image
              src="/images/breakfast.png"
              alt="Breakfast of fruit, granola and fresh milk by a bright window"
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="object-cover"
            />
          </RevealImage>
        </div>
        
      </div>
    </section>
  );
}
