"use client";

import { ChevronDown } from "lucide-react";
import { formatArrival } from "@/lib/arrival";
import { HOTEL } from "@/lib/hotel";

// Roughly when the guest will arrive. Optional: many don't know yet
export function ArrivalField({ hours }: { hours: number[] }) {
  return (
    <div className="flex flex-col gap-3">
      <label htmlFor="arrival" className="field-label w-fit">
        Arrival time
      </label>
      <div className="relative max-w-[320px]">
        <select
          id="arrival"
          name="arrival"
          // React resets the form after a failed booking; making the choice the default keeps it
          onChange={(e) => {
            for (const option of e.target.options) option.defaultSelected = option.selected;
          }}
          aria-describedby="arrival-help"
          className="h-12 w-full cursor-pointer scroll-mt-32 appearance-none rounded-sm border border-[#CFC5B5] bg-white pr-12 pl-4 text-base"
        >
          <option value="">I&apos;m not sure yet</option>
          {hours.map((hour) => (
            <option key={hour} value={hour}>
              {formatArrival(hour)}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute inset-y-0 right-4 my-auto size-5 text-stone" />
      </div>
      <p id="arrival-help" className="text-sm text-stone">
        Check-in opens at {HOTEL.checkIn}. A rough time helps the front desk get ready for you.
      </p>
    </div>
  );
}
