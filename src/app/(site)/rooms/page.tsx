import { Suspense } from "react";
import type { Metadata } from "next";
import { RoomResults } from "@/components/rooms/room-results";

export const metadata: Metadata = { title: "Rooms & suites" };

export default function RoomsPage({ searchParams }: PageProps<"/rooms">) {
  return (
    <main className="site-container flex flex-col gap-8 pt-32 pb-24">
      <div className="flex flex-col gap-3.5">
        <p className="eyebrow text-dragon">Rooms &amp; suites</p>
        <h1 className="font-display text-4xl leading-[1.02] font-semibold md:text-[56px]">Find your room</h1>
      </div>

      <Suspense fallback={<p className="text-stone">Finding rooms…</p>}>
        <RoomResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
