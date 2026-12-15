"use client"; // error boundaries must be Client Components

import Link from "next/link";
import { useEffect } from "react";
import { ErrorScreen, outlineButton } from "@/components/ui/error-screen";
import { HOTEL } from "@/lib/hotel";

// Not named Error: that would shadow the global Error used in the instanceof check below
export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  // Server errors carry a digest that matches the server log, so the desk can find what happened
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null;

  return (
    <ErrorScreen
      eyebrow="Something went wrong"
      title="We couldn't open this page"
      actions={
        <>
          <button type="button" onClick={retry} className="button-primary cursor-pointer">
            Try again
          </button>
          <Link href="/" className={outlineButton}>
            Back to the hotel
          </Link>
        </>
      }
    >
      <p>
        {digest
          ? "The problem is on our side, not yours. Try again in a moment."
          : "Check your connection, then try again. If you were booking, look in My bookings first."}{" "}
        If it keeps happening, write to{" "}
        <a href={`mailto:${HOTEL.email}`} className="font-medium text-ink underline underline-offset-4">
          {HOTEL.email}
        </a>{" "}
        and the front desk will help.
      </p>
      {digest && <p className="mt-3 text-sm text-stone">Reference: {digest}</p>}
    </ErrorScreen>
  );
}
