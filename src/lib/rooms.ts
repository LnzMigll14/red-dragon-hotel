import type { Search } from "@/lib/search";
import { createClient } from "@/lib/supabase/server";

// One row of room_types
export type Room = {
  id: string;
  slug: string;
  name: string;
  capacity: number;
  price_per_night_cents: number;
  description: string | null;
  photos: string[];
  amenities: string[];
};

export async function getRooms(): Promise<Room[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("room_types")
    .select()
    .eq("is_active", true)
    .order("price_per_night_cents");
  if (error) throw error;
  return data;
}

// null when no room has that slug
export async function getRoom(slug: string): Promise<Room | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("room_types")
    .select()
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw error;
  return data;
}

// Room types big enough for the party, with at least one room free for the whole stay
export async function getAvailableRooms({ checkIn, checkOut, guests }: Search): Promise<Room[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("available_room_types", {
    p_check_in: checkIn,
    p_check_out: checkOut,
    p_guests: guests,
  });
  if (error) throw error;
  return data;
}
