"use server";

import { redirect, RedirectType } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { FIRST_HOUR, LAST_HOUR } from "@/lib/arrival";
import { getGuest, requireGuest } from "@/lib/auth";
import { getBooking } from "@/lib/bookings";
import { bookingErrorMessage } from "@/lib/errors";
import { bookingConfirmedEmail } from "@/lib/server/booking-email";
import { sendEmail } from "@/lib/server/send-email";

const bookingSchema = z.object({
  roomTypeId: z.uuid(),
  checkIn: z.iso.date(),
  checkOut: z.iso.date(),
  guests: z.coerce.number().int().min(1).max(10),
  // "" is "I'm not sure yet"; the database leaves the hour empty
  arrival: z.literal("").transform(() => null).or(z.coerce.number().int().min(FIRST_HOUR).max(LAST_HOUR)),
  pay: z.literal("pay_at_hotel"), // shortcut: paying online needs Stripe, which Task 7 adds
});

// Saves the booking, or returns the message to show the guest
export async function createBooking(_prev: string | null, formData: FormData): Promise<string> {
  const parsed = bookingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return "Something in your booking doesn't look right. Choose your room and dates again.";
  const { roomTypeId, checkIn, checkOut, guests, arrival, pay } = parsed.data;

  // No price here: the database works it out, so nobody can send their own
  const { supabase } = await requireGuest();
  const { data: booking, error } = await supabase.rpc("create_booking", {
    p_room_type_id: roomTypeId,
    p_check_in: checkIn,
    p_check_out: checkOut,
    p_guests: guests,
    p_payment_method: pay,
    p_arrival_hour: arrival,
  });
  if (error) {
    if (error.code === "P0001") return bookingErrorMessage(error); // our own "sold out" and friends
    console.error(error);
    // The booking may have been saved and only the answer lost, so "try again" could book a second room
    return "We couldn't tell whether your booking went through. Look in My bookings before you try again.";
  }

  // Once the guest has their confirmation page, so a slow mail service never holds them up
  after(async () => {
    const [saved, guest] = await Promise.all([getBooking(booking.id), getGuest()]);
    if (saved && guest.email)
      await sendEmail(guest.email, bookingConfirmedEmail(saved, guest.name, process.env.NEXT_PUBLIC_SITE_URL!));
  });

  redirect(`/book/confirmed?id=${booking.id}`, RedirectType.replace); // replace: Back must not return to a live Confirm button
}
