import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";

// shortcut: hardcoded until the Supabase client exists, then select from room_types where is_active (same field names)
const ROOM_TYPES = [
  { slug: "standard", name: "Standard", capacity: 2, price_per_night_cents: 250000,
    description: "Queen bed, fine linen and a quiet desk by the window.",
    photo: "/images/rooms/standard.webp", alt: "Queen bed in ivory linen with a deep-red throw, beside a wooden writing desk at a tall window" },
  { slug: "deluxe", name: "Deluxe", capacity: 3, price_per_night_cents: 400000,
    description: "King bed, a reading chair and room to spread out.",
    photo: "/images/rooms/deluxe.webp", alt: "King bed with a red velvet bench at its foot, a leather armchair by the window and walnut-panelled walls" },
  { slug: "family", name: "Family", capacity: 5, price_per_night_cents: 600000,
    description: "A bedroom plus a living and dining room for everyone.",
    photo: "/images/rooms/family.webp", alt: "Living and dining room with a round table for six and a sofa, opening onto a separate bedroom" },
  { slug: "dragon-suite", name: "Dragon Suite", capacity: 4, price_per_night_cents: 1200000,
    description: "Our finest: a private plunge pool above the sea.",
    photo: "/images/rooms/dragon-suite.webp", alt: "Suite terrace with a private infinity pool and loungers, overlooking palm-covered hills and the sea at sunset" },
];

// Prices are stored in centavos; this turns 250000 into "₱2,500"
const peso = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 });

export function RoomsPreview() {
  return (
    <section aria-labelledby="rooms-heading" className="mx-auto flex max-w-[1296px] flex-col gap-12 px-6 py-24 md:px-8 md:py-28">
      <Reveal className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex max-w-[640px] flex-col gap-3.5">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-dragon">Rooms &amp; suites</p>
          <h2 id="rooms-heading" className="text-balance font-display text-4xl font-semibold leading-[1.02] md:text-[56px]">
            Four rooms, one standard of care
          </h2>
        </div>
        <Link href="/rooms" className="py-3 text-[15px] font-semibold underline-offset-4 hover:underline">
          Compare all rooms <span aria-hidden>→</span>
        </Link>
      </Reveal>

      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {ROOM_TYPES.map((room, i) => (
          <li key={room.slug}>
            <Reveal delay={i * 0.08} className="h-full">
            <Link
              href={`/rooms/${room.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded border border-line bg-white transition-[translate,box-shadow] duration-200 ease-out-strong hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-20px_rgb(23_18_15/0.45)]"
            >
              <div className="relative aspect-[4/3.4] overflow-hidden bg-line">
                <Image
                  src={room.photo} alt={room.alt} fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-[scale] duration-500 ease-out-strong group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col gap-2.5 px-5 pb-6 pt-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-[28px] font-semibold leading-tight">{room.name}</h3>
                  <span className="whitespace-nowrap text-[13px] text-stone">Up to {room.capacity}</span>
                </div>
                <p className="text-sm leading-relaxed text-ink/80">{room.description}</p>
                <p className="mt-auto pt-1.5 text-[15px]">
                  <strong className="font-semibold">{peso.format(room.price_per_night_cents / 100)}</strong>{" "}
                  <span className="text-stone">/ night</span>
                </p>
              </div>
            </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}