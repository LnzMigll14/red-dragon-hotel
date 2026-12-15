"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { bookingErrorMessage } from "@/lib/errors";
import { createClient } from "@/lib/supabase/server";

const bookingSchema = z.object({
  roomTypeId: z.uuid(),
  checkIn: z.iso.date(),
  checkOut: z.iso.date(),
  guests: z.coerce.number().int().min(1).max(10),
  pay: z.literal("pay_at_hotel"), // shortcut: paying online needs Stripe, which Task 7 adds
});

// Saves the booking, or returns the message to show the guest
export async function createBooking(_prev: string | null, formData: FormData): Promise<string> {
  const parsed = bookingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return "Something in your booking doesn't look right. Choose your room and dates again.";
  const { roomTypeId, checkIn, checkOut, guests, pay } = parsed.data;

  // No price here: the database works it out, so nobody can send their own
  const supabase = await createClient();
  const { data: booking, error } = await supabase.rpc("create_booking", {
    p_room_type_id: roomTypeId,
    p_check_in: checkIn,
    p_check_out: checkOut,
    p_guests: guests,
    p_payment_method: pay,
  });
  if (error) {
    if (error.code !== "P0001") console.error(error); // P0001 is our own "sold out" and friends; the rest are real faults
    return bookingErrorMessage(error);
  }

  redirect(`/book/confirmed?id=${booking.id}`);
}
