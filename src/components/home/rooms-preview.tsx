import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";
import { formatPHP } from "@/lib/money";
import { ROOM_TYPES } from "@/lib/rooms";

export function RoomsPreview() {
  return (
    <section aria-labelledby="rooms-heading" className="site-container flex flex-col gap-12 py-24 md:py-28">
      <Reveal className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex max-w-[640px] flex-col gap-3.5">
          <p className="eyebrow text-dragon">Rooms &amp; suites</p>
          <h2 id="rooms-heading" className="font-display text-4xl leading-[1.02] font-semibold text-balance md:text-[56px]">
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
                    src={room.photo}
                    alt={room.alt}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-[scale] duration-500 ease-out-strong group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-2.5 px-5 pt-5 pb-6">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-[28px] leading-tight font-semibold">{room.name}</h3>
                    <span className="text-[13px] whitespace-nowrap text-stone">Up to {room.capacity}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-ink/80">{room.description}</p>
                  <p className="mt-auto pt-1.5 text-[15px]">
                    <strong className="font-semibold">{formatPHP(room.price_per_night_cents, { whole: true })}</strong>{" "}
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
