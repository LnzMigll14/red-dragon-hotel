import { io } from "next/cache";
import { SearchForm } from "@/components/booking/search-form";
import { formatShortDate } from "@/lib/dates";
import { ROOM_TYPES } from "@/lib/rooms";
import { Reveal } from "@/components/ui/reveal";
import { parseSearch, stayQuery } from "@/lib/search";
import { RoomCard } from "./room-card";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function RoomResults({ searchParams }: Props) {
  const params = await searchParams;
  await io(); // parseSearch reads today's date, which must happen per request, not once at build
  const search = parseSearch(params);
  const { nights, guests } = search;

  // shortcut: capacity check only; Task 4 replaces this with rpc("available_room_types") for real availability
  const rooms = nights > 0 ? ROOM_TYPES.filter((r) => r.capacity >= guests) : ROOM_TYPES;

  return (
    <>
      <SearchForm checkIn={search.checkIn} checkOut={search.checkOut} guests={guests} />

      {search.error && (
        <p role="alert" className="rounded border border-dragon/30 bg-white px-5 py-4 text-[15px]">
          {search.error} Showing every room instead. Pick your dates above to check availability.
        </p>
      )}

      <h2 className="text-[15px] text-stone" aria-live="polite">
        {nights > 0
          ? `${rooms.length} ${rooms.length === 1 ? "room" : "rooms"} for ${guests} ${guests === 1 ? "guest" : "guests"}, ${formatShortDate(search.checkIn)} – ${formatShortDate(search.checkOut)}`
          : "All rooms and suites"}
      </h2>

      {rooms.length > 0 ? (
        // A new key on each search remounts the list, so the cards rise in again as fresh results
        <ul key={stayQuery(search)} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {rooms.map((room, i) => (
            <li key={room.slug}>
              <Reveal delay={i * 0.06} className="h-full">
                <RoomCard room={room} search={search} />
              </Reveal>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-12 text-center text-stone">Nothing left for those dates. Try moving your stay a day or two.</p>
      )}
    </>
  );
}