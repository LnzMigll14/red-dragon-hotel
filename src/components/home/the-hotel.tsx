import Image from "next/image";
import { Reveal, RevealImage } from "@/components/ui/reveal";
import { HOTEL } from "@/lib/hotel";

const FACTS = ["Breakfast included", `Check-in from ${HOTEL.checkIn}`, "Lobby lounge & bar", "Pay online or at the desk"];

// The first photo fills the left column; the other two stack on the right
const PHOTOS = [
  {
    src: "/images/lounge.webp",
    alt: "Lobby lounge with deep armchairs around low tables, a fireplace and lit display cabinets",
    className: "row-span-2",
  },
  { src: "/images/bath.webp", alt: "Marble bathroom with a freestanding tub under warm wall lamps" },
  { src: "/images/breakfast.webp", alt: "Breakfast of fruit, granola and fresh milk by a bright window" },
];

export function TheHotel() {
  return (
    <section id="hotel" aria-labelledby="hotel-heading" className="scroll-mt-24 bg-parchment">
      <div className="site-container grid items-center gap-14 py-24 md:py-30 lg:grid-cols-2">
        <Reveal className="flex max-w-[480px] flex-col gap-6">
          <p className="eyebrow text-dragon">The hotel</p>
          <h2 id="hotel-heading" className="font-display text-4xl leading-[1.02] font-semibold text-balance md:text-[56px]">
            A lounge for slow afternoons, a bath for long evenings
          </h2>
          <p className="text-[17px] leading-relaxed text-ink/80">
            Tea in the lobby lounge, breakfast by the window, and suites with deep marble tubs. Everything is close by,
            and nothing is rushed.
          </p>
          <ul className="mt-2 grid grid-cols-2 gap-x-6 gap-y-3.5 text-[15px]">
            {FACTS.map((fact) => (
              <li key={fact} className="border-t border-ink/15 pt-3">
                {fact}
              </li>
            ))}
          </ul>
        </Reveal>

        <div className="grid grid-cols-2 grid-rows-[180px_180px] gap-3 md:grid-rows-[220px_220px] md:gap-4">
          {PHOTOS.map((photo, i) => (
            <RevealImage key={photo.src} delay={i * 0.15} className={`relative overflow-hidden rounded ${photo.className ?? ""}`}>
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
            </RevealImage>
          ))}
        </div>
      </div>
    </section>
  );
}
