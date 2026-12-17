"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { getGuest, requireGuest } from "@/lib/auth";
import { bookingReference, getBooking } from "@/lib/bookings";
import { bookingErrorMessage } from "@/lib/errors";
import { bookingCancelledEmail } from "@/lib/server/booking-email";
import { sendEmail } from "@/lib/server/send-email";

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

  const { supabase, userId } = await requireGuest();

  const { error } = await supabase.from("profiles").update({ full_name, phone: phone || null }).eq("id", userId);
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
  const { supabase } = await requireGuest();
  const id = String(formData.get("bookingId"));
  const { error } = await supabase.rpc("cancel_booking", { p_booking_id: id });
  if (error) {
    if (error.code !== "P0001") console.error(error); // P0001 is one of our own messages; the rest are real faults
    return bookingErrorMessage(error);
  }

  after(async () => {
    const [booking, guest] = await Promise.all([getBooking(id), getGuest()]);
    if (booking && guest.email)
      await sendEmail(guest.email, bookingCancelledEmail(booking, guest.name, process.env.NEXT_PUBLIC_SITE_URL!, "guest"));
  });

  redirect(`/account/bookings?cancelled=${bookingReference(id)}`); // loads the stays again, with a confirmation on top
}
