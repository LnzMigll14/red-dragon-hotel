import Link from "next/link";
import { RoomCard } from "@/components/rooms/room-card";
import { Reveal } from "@/components/ui/reveal";
import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { getRooms } from "@/lib/rooms";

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

      <Suspense fallback={<div className="min-h-[440px]" />}>
        <RoomCards />
      </Suspense>
    </section>
  );
}

async function RoomCards() {
  // Without this, one failed query would replace the whole home page, search form included
  const rooms = await getRooms().catch((error) => {
    unstable_rethrow(error); // Next stops the build-time render with an error of its own; let that through
    console.error(error);
    return null;
  });
  if (!rooms) return <p className="text-stone">We couldn&apos;t load the rooms just now. Refresh the page to try again.</p>;

  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {rooms.map((room, i) => (
        <li key={room.slug}>
          <Reveal delay={i * 0.08} className="h-full">
            <RoomCard room={room} />
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
