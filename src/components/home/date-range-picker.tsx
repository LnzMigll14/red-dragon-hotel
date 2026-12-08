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
const pretty = (s: string) =>
  fromIso(s).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const spoken = (s: string) =>
  fromIso(s).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export function DateRangePicker({ checkIn, checkOut, onChange, open, onOpenChange }: Props) {
  // Read the clock only while open: Next.js prerenders the closed form and would freeze the date
  const today = open ? iso(new Date()) : "";
  // "in": the next click picks check-in; "out": it picks check-out
  const [phase, setPhase] = useState<"in" | "out">("in");
  const [focused, setFocused] = useState("");
  const [hovered, setHovered] = useState("");
  const wrapper = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const triggers = { in: useRef<HTMLButtonElement>(null), out: useRef<HTMLButtonElement>(null) };

  const focusDay = focused || today;
  const view = fromIso(focusDay);
  const year = view.getFullYear();
  const month = view.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = !open ? [] : [
    ...Array<null>(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => iso(new Date(year, month, i + 1))),
  ];
  const atFirstMonth = year === fromIso(today).getFullYear() && month === fromIso(today).getMonth();
  // While choosing check-out, hovering shows the stay before it is clicked
  const rangeEnd = checkOut || (phase === "out" && hovered > checkIn ? hovered : "");

  function openAt(which: "in" | "out") {
    setPhase(which === "out" && checkIn ? "out" : "in");
    setFocused(which === "out" ? checkOut || checkIn : checkIn);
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
    if (next >= today) setFocused(next);
  }

  function shiftMonth(by: number) {
    const d = new Date(year, month + by, 1);
    setFocused(iso(d) < today ? today : iso(d));
  }

  // Move real focus to the roving day whenever it changes while open
  useEffect(() => {
    if (open) grid.current?.querySelector<HTMLButtonElement>(`[data-day="${focusDay}"]`)?.focus();
  }, [open, focusDay]);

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

  const trigger = (which: "in" | "out", value: string, text: string) => (
    <button
      ref={triggers[which]}
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open && phase === which}
      onClick={() => (open && phase === which ? close() : openAt(which))}
      className={
        "flex flex-col justify-start gap-1 px-5 py-3 text-left outline-offset-[-4px] transition-colors duration-150 hover:bg-parchment " +
        (open && phase === which ? "bg-parchment" : "")
      }
    >
      <span className={label}>{text}</span>
      <span className={"flex h-11 items-center text-[17px] font-medium " + (value ? "" : "text-stone")}>
        {value ? pretty(value) : "Add date"}
      </span>
    </button>
  );

  return (
    <div ref={wrapper} className="relative grid grid-cols-2 divide-x divide-line">
      {trigger("in", checkIn, "Check-in")}
      {trigger("out", checkOut, "Check-out")}
      <input type="hidden" name="checkIn" value={checkIn} />
      <input type="hidden" name="checkOut" value={checkOut} />

      <MotionConfig reducedMotion="user">
        <AnimatePresence>
          {open && (
            <motion.div
              role="dialog"
              aria-label={phase === "in" ? "Choose check-in date" : "Choose check-out date"}
              initial={{ opacity: 0, y: 6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.2, ease: [0.23, 1, 0.32, 1] } }}
              exit={{ opacity: 0, y: 4, scale: 0.98, transition: { duration: 0.12, ease: [0.23, 1, 0.32, 1] } }}
              // Opens upward: the form sits at the bottom of the hero
              className="absolute bottom-full left-0 z-20 mb-4 w-[min(22rem,calc(100vw-3rem))] origin-bottom-left rounded border border-line bg-ivory p-5 text-ink shadow-[0_24px_60px_-20px_rgb(0_0_0/0.55)]"
            >
              <div className="flex items-center justify-between">
                <button type="button" aria-label="Previous month" disabled={atFirstMonth}
                  onClick={() => shiftMonth(-1)}
                  className="grid size-9 place-items-center rounded-full transition-colors hover:bg-parchment disabled:opacity-30 disabled:hover:bg-transparent">
                  <ChevronLeft className="size-4" aria-hidden />
                </button>
                <p aria-live="polite" className="font-display text-2xl font-semibold">
                  {view.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
                </p>
                <button type="button" aria-label="Next month" onClick={() => shiftMonth(1)}
                  className="grid size-9 place-items-center rounded-full transition-colors hover:bg-parchment">
                  <ChevronRight className="size-4" aria-hidden />
                </button>
              </div>
              <div aria-hidden className="mx-auto mt-3 h-px w-10 bg-gold" />

              <div
                ref={grid}
                role="grid"
                className="mt-4 grid grid-cols-7 gap-y-1 text-center"
                onMouseLeave={() => setHovered("")}
                onKeyDown={(e) => {
                  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
                  if (!step) return;
                  e.preventDefault();
                  moveFocus(step);
                }}
              >
                {WEEKDAYS.map((d) => (
                  <span key={d} role="columnheader" className="pb-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-stone">{d}</span>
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

              <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-sm">
                <span className="text-stone">
                  {phase === "in" || !checkIn ? "Select your check-in date" : "Now select your check-out date"}
                </span>
                {(checkIn || checkOut) && (
                  <button type="button" onClick={() => { onChange("", ""); setPhase("in"); }}
                    className="font-semibold text-dragon underline-offset-4 hover:underline">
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
