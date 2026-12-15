"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, addMonths, formatShortDate, monthOf, nights, todayISO } from "@/lib/dates";
import { MAX_NIGHTS } from "@/lib/search";
import { EASE_OUT } from "@/lib/motion";
import { CalendarMonth } from "./calendar-month";

type Phase = "in" | "out"; // which date the next click picks

type Props = {
  checkIn: string;
  checkOut: string;
  onChange: (checkIn: string, checkOut: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

// Room the calendar needs above the field, plus the floating nav's height (px)
const PANEL_HEIGHT = 470;
const NAV_HEIGHT = 80;

const arrow =
  "absolute top-0 grid size-9 place-items-center rounded-full transition-colors duration-150 hover:bg-parchment disabled:opacity-30 disabled:hover:bg-transparent";

// Two months side by side from md up; read only in event handlers, never during render
const twoUp = () => window.matchMedia("(min-width: 768px)").matches;

// Check-in and check-out fields that open one calendar for the whole stay
export function DateRangePicker({ checkIn, checkOut, onChange, open, onOpenChange }: Props) {
  const [up, setUp] = useState(true);
  // Read the clock only while open: Next.js prerenders the closed form and would freeze the date
  const today = open ? todayISO() : "";
  const thisMonth = today && monthOf(today);
  const [phase, setPhase] = useState<Phase>("in");
  const [focused, setFocused] = useState("");
  const [hovered, setHovered] = useState("");
  const [viewStart, setViewStart] = useState("");
  const wrapper = useRef<HTMLDivElement>(null);

  // On open (md and up), open upward if the calendar fits above the field, else toward the roomier side.
  // Layout effect, so the panel never paints on the wrong side first
  useLayoutEffect(() => {
    if (!open || !wrapper.current) return;
    const { top, bottom } = wrapper.current.getBoundingClientRect();
    const above = top - NAV_HEIGHT;
    const goesUp = above >= PANEL_HEIGHT || above > window.innerHeight - bottom;
    setUp(goesUp);
    // Opening downward: once the panel exists, scroll just enough to show all of it
    if (!goesUp)
      requestAnimationFrame(() =>
        wrapper.current?.querySelector('[role="dialog"]')?.scrollIntoView({ block: "nearest", behavior: "smooth" }),
      );
  }, [open]);
  const calendar = useRef<HTMLDivElement>(null);
  const moveFocusPending = useRef(false);
  const triggers = { in: useRef<HTMLButtonElement>(null), out: useRef<HTMLButtonElement>(null) };

  // First month shown; never before the current month
  const start = viewStart > thisMonth ? viewStart : thisMonth;
  const focusDay = focused && focused >= today ? focused : today;
  // While choosing check-out, hovering shows the stay before it is clicked
  const rangeEnd = checkOut || (phase === "out" && hovered > checkIn ? hovered : "");

  // While choosing check-out, days past the longest stay are greyed out
  const maxDay = phase === "out" && checkIn ? addDays(checkIn, MAX_NIGHTS) : "";

  function openAt(which: Phase) {
    const target = (which === "out" ? checkOut || checkIn : checkIn) || todayISO();
    // Picking check-out on desktop: keep the check-in month on the left when the stay spans two months
    const keepCheckIn = which === "out" && checkIn && twoUp() && addMonths(monthOf(checkIn), 1) === monthOf(target);
    setPhase(which === "out" && checkIn ? "out" : "in");
    setFocused(target);
    setViewStart(keepCheckIn ? monthOf(checkIn) : monthOf(target));
    onOpenChange(true);
  }

  function close() {
    onOpenChange(false);
    setHovered("");
  }

  function pick(day: string) {
    if (phase === "in" || !checkIn || day <= checkIn) {
      onChange(day, checkOut > day && checkOut <= addDays(day, MAX_NIGHTS) ? checkOut : "");
      setPhase("out");
      return;
    }
    onChange(checkIn, day);
    close();
    triggers.out.current?.focus();
  }

  function moveFocus(days: number) {
    const next = addDays(focusDay, days);
    if (next < today || (maxDay && next > maxDay)) return;
    const month = monthOf(next);
    const last = addMonths(start, twoUp() ? 1 : 0);
    if (month < start) setViewStart(month);
    else if (month > last) setViewStart(addMonths(month, twoUp() ? -1 : 0));
    moveFocusPending.current = true;
    setFocused(next);
  }

  function shiftMonth(by: number) {
    const next = addMonths(start, by);
    const newStart = next > thisMonth ? next : thisMonth;
    setViewStart(newStart);
    // Keep the keyboard's tab stop on a visible day
    const last = addMonths(newStart, twoUp() ? 1 : 0);
    if (monthOf(focusDay) < newStart || monthOf(focusDay) > last) {
      setFocused(newStart > today ? newStart : today);
    }
  }

  const focusDayButton = useEffectEvent(() => {
    calendar.current?.querySelector<HTMLButtonElement>(`[data-day="${focusDay}"]`)?.focus({ preventScroll: true });
  });

  // Close and, after Escape, hand focus back to the field
  const dismiss = useEffectEvent((returnFocus: boolean) => {
    close();
    if (returnFocus) triggers[phase].current?.focus();
  });

  // On open, put focus on the calendar
  useEffect(() => {
    if (open) focusDayButton();
  }, [open]);

  // After an arrow key, follow the roving day with real focus
  useEffect(() => {
    if (!moveFocusPending.current) return;
    moveFocusPending.current = false;
    focusDayButton();
  });

  // While open: close on a click outside, or on Escape
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) dismiss(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss(true);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const trigger = (which: Phase, value: string, text: string) => {
    const active = open && phase === which;
    return (
      <button
        ref={triggers[which]}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={active}
        onClick={() => (active ? close() : openAt(which))}
        className={
          // The red bar under the field says which date the calendar is choosing
          "relative flex flex-col justify-start gap-1 px-5 py-3 text-left outline-offset-[-4px] transition-colors duration-150 hover:bg-parchment " +
          "after:absolute after:inset-x-5 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-dragon after:transition-transform after:duration-200 after:ease-out-strong " +
          (active ? "bg-parchment after:scale-x-100" : "")
        }
      >
        <span className="field-label">{text}</span>
        <span className={"flex h-11 items-center truncate text-[17px] font-medium " + (value ? "" : "text-stone")}>
          {value ? formatShortDate(value) : "Add date"}
        </span>
      </button>
    );
  };

  const month = (first: string, className?: string) => (
    <CalendarMonth
      key={first}
      month={first}
      today={today}
      maxDay={maxDay}
      checkIn={checkIn}
      checkOut={checkOut}
      rangeEnd={rangeEnd}
      focusDay={focusDay}
      onPick={pick}
      onHover={setHovered}
      onFocusDay={setFocused}
      className={className}
    />
  );

  return (
    <div ref={wrapper} data-picker={open ? "open" : "closed"} className="relative grid grid-cols-2 divide-x divide-line">
      {trigger("in", checkIn, "Check-in")}
      {trigger("out", checkOut, "Check-out")}
      <input type="hidden" name="checkIn" value={checkIn} />
      <input type="hidden" name="checkOut" value={checkOut} />

      <AnimatePresence>
        {open && (
          // Phones only: dims the page behind the bottom sheet; tapping it closes the calendar
          <motion.div
            key="backdrop"
            aria-hidden
            onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.2 } }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            className="fixed inset-0 z-20 bg-ink/50 md:hidden"
          />
        )}
        {open && (
          <motion.div
            key="panel"
            role="dialog"
            aria-label={phase === "in" ? "Choose check-in date" : "Choose check-out date"}
            initial={{ opacity: 0, y: up ? 6 : -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.2, ease: EASE_OUT } }}
            exit={{ opacity: 0, y: up ? 4 : -4, scale: 0.99, transition: { duration: 0.12, ease: EASE_OUT } }}
            // Phones: a bottom sheet, since there is no room above the form.
            // md and up: opens toward the free space and spans both date fields.
            className={
              "fixed inset-x-0 bottom-0 z-30 max-h-[85svh] overflow-y-auto rounded-t-xl border-t border-line bg-ivory p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-ink md:absolute md:left-0 md:max-h-none md:w-full md:min-w-[40rem] md:overflow-visible md:rounded md:border md:px-8 md:pt-7 md:pb-5 " +
              (up
                ? "md:bottom-full md:mb-3 md:origin-bottom md:shadow-[0_-16px_48px_-16px_rgb(0_0_0/0.6)]"
                : "md:top-full md:bottom-auto md:mt-3 md:origin-top md:shadow-[0_24px_60px_-24px_rgb(0_0_0/0.6)]")
            }
          >
            <div className="relative">
              <button
                type="button"
                aria-label="Previous month"
                disabled={start === thisMonth}
                onClick={() => shiftMonth(-1)}
                className={`${arrow} left-0`}
              >
                <ChevronLeft className="size-4" aria-hidden />
              </button>
              <button type="button" aria-label="Next month" onClick={() => shiftMonth(1)} className={`${arrow} right-0`}>
                <ChevronRight className="size-4" aria-hidden />
              </button>

              <div
                ref={calendar}
                className="grid gap-10 md:grid-cols-2"
                onMouseLeave={() => setHovered("")}
                onKeyDown={(e) => {
                  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
                  if (!step) return;
                  e.preventDefault();
                  moveFocus(step);
                }}
              >
                {month(start)}
                {month(addMonths(start, 1), "hidden md:block")}
              </div>
            </div>

            <div className="mt-5 flex min-h-9 items-center justify-between gap-4 border-t border-line pt-4 text-sm">
              <StaySummary checkIn={checkIn} rangeEnd={rangeEnd} />
              {(checkIn || checkOut) && (
                <button
                  type="button"
                  onClick={() => {
                    onChange("", "");
                    setPhase("in");
                  }}
                  className="shrink-0 font-semibold text-dragon underline-offset-4 hover:underline"
                >
                  Clear
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// The line under the calendar: what to pick next, or the stay so far
function StaySummary({ checkIn, rangeEnd }: { checkIn: string; rangeEnd: string }) {
  const stayNights = nights(checkIn, rangeEnd);
  if (!checkIn) return <p className="text-stone">Select your check-in date</p>;
  if (stayNights <= 0) {
    return (
      <p className="text-stone">
        Check-in <span className="font-medium text-ink">{formatShortDate(checkIn)}</span> · now select your check-out date
      </p>
    );
  }
  return (
    <p className="text-stone">
      <span className="font-medium text-ink">
        {formatShortDate(checkIn)} – {formatShortDate(rangeEnd)}
      </span>{" "}
      · {stayNights} {stayNights === 1 ? "night" : "nights"}
    </p>
  );
}
