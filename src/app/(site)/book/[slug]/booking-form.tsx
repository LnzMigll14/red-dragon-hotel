"use client";

import { useActionState } from "react";
import Link from "next/link";
import { SubmitButton } from "@/components/ui/submit-button";
import { createBooking } from "../actions";

// The page fills in the fields; this sends them and shows what went wrong
export function BookingForm({ children, searchHref }: { children: React.ReactNode; searchHref: string }) {
  const [error, action] = useActionState(createBooking, null);

  return (
    <form action={action} className="flex flex-col gap-10">
      {children}
      {error && (
        <p role="alert" className="rounded border border-dragon/30 bg-white px-5 py-4 text-[15px]">
          {error}{" "}
          <Link href={searchHref} className="font-semibold text-dragon underline underline-offset-4">
            See available rooms
          </Link>
        </p>
      )}
      <SubmitButton pendingLabel="Confirming your booking">Confirm booking</SubmitButton>
    </form>
  );
}
