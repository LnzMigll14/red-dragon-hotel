"use client";

import { useState } from "react";
import Form from "next/form";
import { useFormStatus } from "react-dom";
import { nights as nightsBetween } from "@/lib/dates";
import { DateRangePicker } from "./date-range-picker";
import { MAX_GUESTS } from "@/lib/search";

const stepper =
  "grid size-11 cursor-pointer place-items-center rounded-full border border-[#CFC5B5] text-lg leading-none " +
  "transition-transform duration-150 ease-out-strong active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40";

// Dates and guests, submitted as a GET to /rooms?checkIn=…&checkOut=…&guests=…

type Props = { checkIn?: string; checkOut?: string; guests?: number };

export function SearchForm(props: Props) {
  const [checkIn, setCheckIn] = useState(props.checkIn ?? "");
  const [checkOut, setCheckOut] = useState(props.checkOut ?? "");
  const [guests, setGuests] = useState(props.guests ?? 2);
  const [pickerOpen, setPickerOpen] = useState(false);
  const nights = nightsBetween(checkIn, checkOut);

  // Back, Forward and the nav change the address without remounting the form, so take its new values
  const [last, setLast] = useState(props);
  if (props.checkIn !== last.checkIn || props.checkOut !== last.checkOut || props.guests !== last.guests) {
    setLast(props);
    setCheckIn(props.checkIn ?? "");
    setCheckOut(props.checkOut ?? "");
    setGuests(props.guests ?? 2);
  }

  return (
    <Form
      action="/rooms"
      aria-label="Search available rooms"
      // Hidden date inputs can't be `required`, so open the calendar instead of searching without dates
      onSubmit={(e) => {
        if (nights > 0) return;
        e.preventDefault();
        setPickerOpen(true);
      }}
      className="mt-2 grid divide-y divide-line rounded bg-ivory p-2 text-ink shadow-[0_24px_60px_-24px_rgb(0_0_0/0.6)] lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:divide-x lg:divide-y-0"
    >
      <DateRangePicker
        checkIn={checkIn}
        checkOut={checkOut}
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onChange={(inDate, outDate) => {
          setCheckIn(inDate);
          setCheckOut(outDate);
        }}
      />

      {/* Label on top, then a 44px value row, so it lines up with the date fields */}
      <div role="group" aria-label="Guests" className="flex flex-col justify-center gap-1 px-5 py-3">
        <span className="field-label">Guests</span>
        <div className="flex h-11 items-center gap-3">
          <button
            type="button"
            aria-label="Fewer guests"
            className={stepper}
            disabled={guests <= 1}
            onClick={() => setGuests((g) => Math.max(1, g - 1))}
          >
            −
          </button>
          <span aria-live="polite" className="min-w-16 text-center text-[17px] font-medium">
            {guests} {guests === 1 ? "guest" : "guests"}
          </span>
          <button
            type="button"
            aria-label="More guests"
            className={stepper}
            disabled={guests >= MAX_GUESTS}
            onClick={() => setGuests((g) => Math.min(MAX_GUESTS, g + 1))}
          >
            +
          </button>
        </div>
        <input type="hidden" name="guests" value={guests} />
      </div>

      <SearchButton nights={nights} />
    </Form>
  );
}

// Says it is searching while the results load: they can take a moment on a slow connection
function SearchButton({ nights }: { nights: number }) {
  const { pending } = useFormStatus();
  return (
      <button
        type="submit"
        aria-disabled={pending}
        className="flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-sm border-transparent! bg-dragon px-10 py-3 text-white transition-[transform,background-color] duration-150 ease-out-strong hover:bg-ember active:scale-[0.97] aria-disabled:pointer-events-none aria-disabled:opacity-80 max-lg:mt-2 lg:ml-2"
      >
        <span className="text-base font-semibold">{pending ? "Searching…" : "Search rooms"}</span>
        <span className="text-xs text-[#F6D9D3]">
          {nights > 0 ? `${nights} ${nights === 1 ? "night" : "nights"}` : "Pick your dates"}
        </span>
      </button>
  );
}
