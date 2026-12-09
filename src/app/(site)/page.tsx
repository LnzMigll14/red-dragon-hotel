import { Hero } from "@/components/home/hero";
import { RoomsPreview } from "@/components/home/rooms-preview";
import { TheHotel } from "@/components/home/the-hotel";
import {FindUs} from "@/components/home/find-us";

export default function Home() {
  return (
    <main>
      <Hero />
      <RoomsPreview />
      <TheHotel />
      <FindUs />
    </main>
  );
}
