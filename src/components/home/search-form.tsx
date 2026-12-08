"use client";

import { useState } from "react";
import Form from "next/form";
import { DateRangePicker } from "./date-range-picker";

const MAX_GUESTS = 5;

const label = "text-[11px] font-semibold uppercase tracking-[0.2em] text-stone";
// Every field: label on top, then a 44px value row, so labels and values line up across the form
const field = "flex flex-col justify-center gap-1 px-5 py-3";
const stepper =
  "grid size-11 cursor-pointer place-items-center rounded-full border border-[#CFC5B5] text-lg leading-none " +
  "transition-transform duration-150 ease-out-strong active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40";

// "2026-12-18" strings both parse as UTC midnight, so the difference is whole days
function nightsBetween(checkIn: string, checkOut: string) {
  if (!checkIn || !checkOut) return 0;
  return Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86_400_000);
}

export function SearchForm() {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(2);
  const [pickerOpen, setPickerOpen] = useState(false);
  const nights = nightsBetween(checkIn, checkOut);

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
      className="mt-2 grid divide-y divide-line rounded bg-ivory p-2 text-ink shadow-[0_24px_60px_-24px_rgb(0_0_0/0.6)] md:grid-cols-[minmax(0,1fr)_auto_auto] md:divide-x md:divide-y-0"
    >
      <DateRangePicker checkIn={checkIn} checkOut={checkOut} open={pickerOpen} onOpenChange={setPickerOpen}
        onChange={(inDate, outDate) => { setCheckIn(inDate); setCheckOut(outDate); }} />

      <div role="group" aria-label="Guests" className={field}>
        <span className={label}>Guests</span>
        <div className="flex h-11 items-center gap-3">
          <button type="button" aria-label="Fewer guests" className={stepper}
            disabled={guests <= 1} onClick={() => setGuests((g) => Math.max(1, g - 1))}>−</button>
          <span aria-live="polite" className="min-w-16 text-center text-[17px] font-medium">
            {guests} {guests === 1 ? "guest" : "guests"}
          </span>
          <button type="button" aria-label="More guests" className={stepper}
            disabled={guests >= MAX_GUESTS} onClick={() => setGuests((g) => Math.min(MAX_GUESTS, g + 1))}>+</button>
        </div>
        <input type="hidden" name="guests" value={guests} />
      </div>

      <button type="submit"
        className="flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-sm border-transparent! bg-dragon px-10 py-3 text-white transition-[transform,background-color] duration-150 ease-out-strong hover:bg-ember active:scale-[0.97] max-md:mt-2 md:ml-2">
        <span className="text-base font-semibold">Search rooms</span>
        <span className="text-xs text-[#F6D9D3]">
          {nights > 0 ? `${nights} ${nights === 1 ? "night" : "nights"}` : "Pick your dates"}
        </span>
      </button>
    </Form>
  );
}