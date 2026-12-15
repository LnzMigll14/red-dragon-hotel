"use client";

import { useActionState } from "react";
import { cancelBooking } from "@/app/(site)/account/actions";
import { outlineButton } from "@/components/ui/error-screen";

export function CancelForm({ bookingId }: { bookingId: string }) {
  const [error, action, pending] = useActionState(cancelBooking, null);

  return (
    <form action={action} className="flex flex-col items-start gap-4">
      <input type="hidden" name="bookingId" value={bookingId} />
      {error && <p role="alert" className="text-[15px] font-medium text-dragon">{error}</p>}
      <button type="submit" disabled={pending} className={`${outlineButton} cursor-pointer disabled:pointer-events-none disabled:opacity-60`}>
        {pending ? "Cancelling…" : "Yes, cancel it"}
      </button>
    </form>
  );
}
