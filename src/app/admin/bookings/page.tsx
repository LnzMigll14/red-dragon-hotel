import { Suspense } from "react";
import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { BookingRow } from "@/components/admin/booking-row";
import { getAdminBookings } from "@/lib/admin-bookings";
import { STATUSES, type BookingStatus } from "@/lib/booking-status";

export const metadata: Metadata = { title: "Bookings" };

const COLUMNS = ["Reference", "Guest", "Room", "Stay", "Total", "Payment", "Status", "Next step"];

export default function AdminBookingsPage({ searchParams }: PageProps<"/admin/bookings">) {
  return (
    <Suspense fallback={<p className="text-stone">Loading bookings…</p>}>
      <Bookings searchParams={searchParams} />
    </Suspense>
  );
}

async function Bookings({ searchParams }: Pick<PageProps<"/admin/bookings">, "searchParams">) {
  const query = await searchParams;
  const search = typeof query.q === "string" ? query.q.trim() : "";
  const status = Object.keys(STATUSES).find((s) => s === query.status) as BookingStatus | undefined;
  const bookings = await getAdminBookings({ status, search });

  // Both filters live in the address, so Back and a saved link bring the same list
  const filters = [["All", undefined], ...Object.entries(STATUSES).map(([value, { label }]) => [label, value])];
  const hrefFor = (value?: string) => {
    const params = new URLSearchParams({ ...(value && { status: value }), ...(search && { q: search }) });
    return `/admin/bookings${params.size ? `?${params}` : ""}`;
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-[40px] leading-[1.05] font-semibold">Bookings</h1>
        <Form action="/admin/bookings" className="flex w-full max-w-[400px] items-end gap-2">
          {status && <input type="hidden" name="status" value={status} />}
          <label className="flex flex-1 flex-col gap-1.5 text-[13px] font-medium">
            Guest or reference
            {/* key: a new search in the address refills the box */}
            <input
              key={search}
              type="search"
              name="q"
              defaultValue={search}
              className="h-11 w-full rounded-sm border border-[#CFC5B5] bg-white px-3.5 text-base font-normal"
            />
          </label>
          <button type="submit" className="h-11 cursor-pointer rounded-sm bg-ink px-5 text-sm font-semibold text-ivory">Search</button>
        </Form>
      </div>

      <nav aria-label="Filter by status" className="flex flex-wrap gap-2 text-[13px] font-medium">
        {filters.map(([label, value]) => (
          <Link
            key={label}
            href={hrefFor(value)}
            aria-current={value === status ? "page" : undefined}
            className="inline-flex min-h-10 items-center rounded-full border border-[#CFC5B5] px-3.5 transition-colors duration-150 hover:border-ink aria-[current]:border-ink aria-[current]:bg-ink aria-[current]:text-ivory"
          >
            {label}
          </Link>
        ))}
      </nav>

      {bookings.length === 0 ? (
        <p className="rounded border border-line px-4 py-10 text-center text-[15px]">
          No bookings here. Try another status, a surname or the first letters of a reference.
        </p>
      ) : (
        // Scrolls sideways on small screens; tabIndex lets the keyboard scroll it too
        <div tabIndex={0} role="region" aria-label="Bookings" className="overflow-x-auto rounded border border-line">
          <table className="w-full min-w-[1040px] text-sm">
            <thead className="bg-ivory text-left text-[13px] text-stone">
              <tr>
                {COLUMNS.map((name) => (
                  <th key={name} scope="col" className="px-4 py-3 font-medium nth-5:text-right last:text-right">{name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => <BookingRow key={booking.id} booking={booking} />)}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-[13px] text-stone">{bookings.length} {bookings.length === 1 ? "booking" : "bookings"}</p>
    </>
  );
}