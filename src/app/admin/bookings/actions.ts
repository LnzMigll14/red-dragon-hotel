"use server";

import { refresh } from "next/cache";
import { requireGuest } from "@/lib/auth";

// Each button sends its step: "paid", or the status to move to. Returns the message to show if it didn't work.
// Safe for anyone to call: the database checks that they are an admin and that the step is allowed
export async function updateBooking(_prev: string | null, formData: FormData): Promise<string | null> {
  const { supabase } = await requireGuest();
  const id = String(formData.get("bookingId"));
  const step = String(formData.get("step"));

  const { error } =
    step === "paid"
      ? await supabase.rpc("admin_mark_paid", { p_booking_id: id })
      : await supabase.rpc("admin_set_booking_status", { p_booking_id: id, p_status: step });

  refresh(); // loads the list again, also after a refusal: someone else may have changed the booking
  if (!error) return null;
  if (error.code === "P0001") return "This booking had already changed. Check it and try again.";
  console.error(error);
  return "That didn't save. Try again in a moment.";
}