"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { bookingErrorMessage } from "@/lib/errors";
import { createClient } from "@/lib/supabase/server";

const detailsSchema = z.object({
  full_name: z.string().trim().min(1).max(100),
  phone: z.string().trim().regex(/^(\+?[\d\s().-]{7,20})?$/), // may be empty
});

export type DetailsState = { full_name: string; phone: string; error?: string; saved?: boolean } | null;

export async function updateDetails(_prev: DetailsState, formData: FormData): Promise<DetailsState> {
  const typed = { full_name: String(formData.get("full_name") ?? ""), phone: String(formData.get("phone") ?? "") };
  const parsed = detailsSchema.safeParse(typed);
  if (!parsed.success) return { ...typed, error: "Check your name and phone number, then try again." };
  const { full_name, phone } = parsed.data;
  const failed = { ...typed, error: "We couldn't save your details. Try again in a moment." };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) return { ...typed, error: "You've been signed out. Sign in again to save your details." };

  const { error } = await supabase.from("profiles").update({ full_name, phone: phone || null }).eq("id", data.claims.sub);
  if (error) return failed;

  // The session carries its own copy of the name (checkout and the welcome page read it), so change that too.
  // Refreshing puts the new name in the cookie now instead of when the session next renews.
  const { error: nameError } = await supabase.auth.updateUser({ data: { full_name } });
  if (nameError) return failed;
  await supabase.auth.refreshSession();

  return { full_name, phone, saved: true };
}

// Cancels the guest's own booking, or returns the message to show. The database checks whose it is and the dates
export async function cancelBooking(_prev: string | null, formData: FormData): Promise<string | null> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_booking", { p_booking_id: formData.get("bookingId") });
  if (error) {
    if (error.code !== "P0001") console.error(error); // P0001 is one of our own messages; the rest are real faults
    return bookingErrorMessage(error);
  }

  refresh(); // loads the page again, so the stay moves to "Past and cancelled"
  return null;
}
