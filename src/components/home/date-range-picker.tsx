"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = {
  checkIn: string;
  checkOut: string;
  onChange: (checkIn: string, checkOut: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const label = "text-[11px] font-semibold uppercase tracking-[0.2em] text-stone";
const arrow =
  "absolute top-0 grid size-9 place-items-center rounded-full transition-colors duration-150 hover:bg-parchment disabled:opacity-30 disabled:hover:bg-transparent";

// Dates stay as "YYYY-MM-DD" strings, built from local parts (toISOString would shift them to UTC)
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fromIso = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const addDays = (s: string, n: number) => {
  const d = fromIso(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
// Months are kept as the 1st of the month, so plain string comparison orders them
const monthOf = (s: string) => s.slice(0, 8) + "01";
const addMonths = (first: string, n: number) => {
  const d = fromIso(first);
  return iso(new Date(d.getFullYear(), d.getMonth() + n, 1));
};
const nightsBetween = (a: string, b: string) =>
  Math.round((fromIso(b).getTime() - fromIso(a).getTime()) / 86_400_000);
const pretty = (s: string) =>
  fromIso(s).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const spoken = (s: string) =>
  fromIso(s).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
// Two months side by side from md up; only read in event handlers, never during render
const twoUp = () => window.matchMedia("(min-width: 768px)").matches;

export function DateRangePicker({ checkIn, checkOut, onChange, open, onOpenChange }: Props) {
  // Read the clock only while open: Next.js prerenders the closed form and would freeze the date
  const today = open ? iso(new Date()) : "";
  const thisMonth = today && monthOf(today);
  // "in": the next click picks check-in; "out": it picks check-out
  const [phase, setPhase] = useState<"in" | "out">("in");
  const [focused, setFocused] = useState("");
  const [hovered, setHovered] = useState("");
  const [viewStart, setViewStart] = useState("");
  const wrapper = useRef<HTMLDivElement>(null);
  const calendar = useRef<HTMLDivElement>(null);
  const moveFocusPending = useRef(false);
  const triggers = { in: useRef<HTMLButtonElement>(null), out: useRef<HTMLButtonElement>(null) };

  // First month shown; never before the current month
  const start = viewStart > thisMonth ? viewStart : thisMonth;
  const focusDay = focused && focused >= today ? focused : today;
  // While choosing check-out, hovering shows the stay before it is clicked
  const rangeEnd = checkOut || (phase === "out" && hovered > checkIn ? hovered : "");
  const nights = checkIn && rangeEnd ? nightsBetween(checkIn, rangeEnd) : 0;

  function openAt(which: "in" | "out") {
    const now = iso(new Date());
    const target = (which === "out" ? checkOut || checkIn : checkIn) || now;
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
      onChange(day, checkOut > day ? checkOut : "");
      setPhase("out");
      return;
    }
    onChange(checkIn, day);
    close();
    triggers.out.current?.focus();
  }

  function moveFocus(days: number) {
    const next = addDays(focusDay, days);
    if (next < today) return;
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

  const focusDayButton = () =>
    calendar.current?.querySelector<HTMLButtonElement>(`[data-day="${focusDay}"]`)?.focus({ preventScroll: true });

  // On open, put focus on the calendar
  useEffect(() => {
    if (open) focusDayButton();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when it opens
  }, [open]);

  // After an arrow key, follow the roving day with real focus
  useEffect(() => {
    if (!moveFocusPending.current) return;
    moveFocusPending.current = false;
    focusDayButton();
  });

  // Close on a click outside, or on Escape (focus goes back to the field)
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      triggers[phase].current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  });

  const trigger = (which: "in" | "out", value: string, text: string) => {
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
        <span className={label}>{text}</span>
        <span className={"flex h-11 items-center truncate text-[17px] font-medium " + (value ? "" : "text-stone")}>
          {value ? pretty(value) : "Add date"}
        </span>
      </button>
    );
  };

  const renderMonth = (first: string, className = "") => {
    const d = fromIso(first);
    const year = d.getFullYear();
    const m = d.getMonth();
    const title = d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    const cells: (string | null)[] = [
      ...Array<null>(new Date(year, m, 1).getDay()).fill(null),
      ...Array.from({ length: new Date(year, m + 1, 0).getDate() }, (_, i) => iso(new Date(year, m, i + 1))),
    ];
    return (
      <div key={first} className={className}>
        <p className="text-center font-display text-2xl font-semibold leading-9">{title}</p>
        <div aria-hidden className="mx-auto mt-2 h-px w-10 bg-gold" />
        <div role="grid" aria-label={title} className="mt-4 grid grid-cols-7 gap-y-1 text-center">
          {WEEKDAYS.map((w) => (
            <span key={w} role="columnheader" className="pb-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-stone">{w}</span>
          ))}
          {cells.map((day, i) => {
            if (!day) return <span key={`blank-${i}`} />;
            const past = day < today;
            const isEnd = day === checkIn || day === checkOut;
            const inRange = checkIn && rangeEnd && day > checkIn && day < rangeEnd;
            return (
              <div key={day} role="gridcell" aria-selected={isEnd}
                className={
                  "relative " +
                  (inRange ? "bg-parchment " : "") +
                  // The stay's band runs from the check-in circle to the check-out circle
                  (day === checkIn && rangeEnd ? "bg-linear-to-r from-transparent from-50% to-parchment to-50% " : "") +
                  (day === rangeEnd && checkIn ? "bg-linear-to-l from-transparent from-50% to-parchment to-50% " : "")
                }>
                <button
                  type="button"
                  data-day={day}
                  tabIndex={day === focusDay ? 0 : -1}
                  disabled={past}
                  aria-label={spoken(day)}
                  onClick={() => pick(day)}
                  onMouseEnter={() => setHovered(day)}
                  onFocus={() => setFocused(day)}
                  className={
                    "relative mx-auto grid size-10 place-items-center rounded-full text-[15px] tabular-nums transition-[background-color,color,transform] duration-150 ease-out-strong active:scale-[0.97] disabled:cursor-not-allowed disabled:text-stone/40 " +
                    (isEnd ? "bg-dragon font-semibold text-white " : "enabled:hover:bg-line ") +
                    (day === rangeEnd && !isEnd ? "bg-line " : "")
                  }
                >
                  {fromIso(day).getDate()}
                  {day === today && !isEnd && (
                    <span aria-hidden className="absolute bottom-1.5 size-1 rounded-full bg-gold" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div ref={wrapper} data-picker={open ? "open" : "closed"} className="relative grid grid-cols-2 divide-x divide-line">
      {trigger("in", checkIn, "Check-in")}
      {trigger("out", checkOut, "Check-out")}
      <input type="hidden" name="checkIn" value={checkIn} />
      <input type="hidden" name="checkOut" value={checkOut} />

      <MotionConfig reducedMotion="user">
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
              initial={{ opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.2, ease: [0.23, 1, 0.32, 1] } }}
              exit={{ opacity: 0, y: 4, scale: 0.99, transition: { duration: 0.12, ease: [0.23, 1, 0.32, 1] } }}
              // Phones: a bottom sheet, since there is no room above the form.
              // md and up: opens upward (the form sits at the bottom of the hero) and spans both date fields.
              className="fixed inset-x-0 bottom-0 z-30 max-h-[85svh] overflow-y-auto rounded-t-xl border-t border-line bg-ivory p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-ink md:absolute md:bottom-full md:left-0 md:mb-3 md:max-h-none md:w-full md:min-w-[40rem] md:origin-bottom md:overflow-visible md:rounded md:border md:px-8 md:pb-5 md:pt-7 md:shadow-[0_-16px_48px_-16px_rgb(0_0_0/0.6)]"
            >
              <div className="relative">
                <button type="button" aria-label="Previous month" disabled={start === thisMonth}
                  onClick={() => shiftMonth(-1)} className={`${arrow} left-0`}>
                  <ChevronLeft className="size-4" aria-hidden />
                </button>
                <button type="button" aria-label="Next month"
                  onClick={() => shiftMonth(1)} className={`${arrow} right-0`}>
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
                  {renderMonth(start)}
                  {renderMonth(addMonths(start, 1), "hidden md:block")}
                </div>
              </div>

              <div className="mt-5 flex min-h-9 items-center justify-between gap-4 border-t border-line pt-4 text-sm">
                <p className="text-stone">
                  {!checkIn
                    ? "Select your check-in date"
                    : nights > 0
                      ? <><span className="font-medium text-ink">{pretty(checkIn)} – {pretty(rangeEnd)}</span> · {nights} {nights === 1 ? "night" : "nights"}</>
                      : <>Check-in <span className="font-medium text-ink">{pretty(checkIn)}</span> · now select your check-out date</>}
                </p>
                {(checkIn || checkOut) && (
                  <button type="button" onClick={() => { onChange("", ""); setPhase("in"); }}
                    className="shrink-0 font-semibold text-dragon underline-offset-4 hover:underline">
                    Clear
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </MotionConfig>
    </div>
  );
}
