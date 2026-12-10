import { ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatPHP } from "@/lib/money";
import { ROOM_TYPES } from "@/lib/rooms";

import { stayQuery, type Search } from "@/lib/search";

type Room = (typeof ROOM_TYPES)[number];

// With nights, the price line shows the stay's total instead of the nightly rate
export function RoomCard({ room, search }: { room: Room; search?: Search }) {
  const nights = search?.nights ?? 0;
  return (
    <Link
      href={`/rooms/${room.slug}${search ? stayQuery(search) : ""}`}
      className="group flex h-full flex-col overflow-hidden rounded border border-line bg-white transition-[translate,box-shadow] duration-200 ease-out-strong hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-20px_rgb(23_18_15/0.45)]"
    >
      {/* Named like the room page's main photo, so opening the room glides this photo into place */}
      <ViewTransition name={`room-photo-${room.slug}`} share="photo-morph" default="none">
        <div className="relative aspect-[4/3.4] overflow-hidden bg-line">
          <Image
            src={room.photo}
            alt={room.alt}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-[scale] duration-500 ease-out-strong group-hover:scale-[1.03]"
          />
        </div>
      </ViewTransition>
      <div className="flex flex-1 flex-col gap-2.5 px-5 pt-5 pb-6">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-[28px] leading-tight font-semibold">{room.name}</h3>
          <span className="text-[13px] whitespace-nowrap text-stone">Up to {room.capacity}</span>
        </div>
        <p className="text-sm leading-relaxed text-ink/80">{room.description}</p>
        <p className="mt-auto pt-1.5 text-[15px]">
          {nights > 0 ? (
            <>
              <strong className="font-semibold">{formatPHP(room.price_per_night_cents * nights, { whole: true })}</strong>{" "}
              <span className="text-stone">
                for {nights} {nights === 1 ? "night" : "nights"}
              </span>
            </>
          ) : (
            <>
              <strong className="font-semibold">{formatPHP(room.price_per_night_cents, { whole: true })}</strong>{" "}
              <span className="text-stone">/ night</span>
            </>
          )}
        </p>
      </div>
    </Link>
  );
}
