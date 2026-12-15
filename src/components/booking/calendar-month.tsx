import { formatLongDate, formatMonth } from "@/lib/dates";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

type Props = {
  month: string; // its first day, "YYYY-MM-01"
  today: string;
  maxDay: string; // the last day that can be picked, or ""
  checkIn: string;
  checkOut: string;
  rangeEnd: string; // check-out, or the hovered day while choosing it
  focusDay: string; // the one day reachable with Tab; arrow keys move it
  onPick: (day: string) => void;
  onHover: (day: string) => void;
  onFocusDay: (day: string) => void;
  className?: string;
};

// One month of the date range picker, as an accessible grid of day buttons
export function CalendarMonth({ month, today, maxDay, checkIn, checkOut, rangeEnd, focusDay, onPick, onHover, onFocusDay, className }: Props) {
  const title = formatMonth(month);
  const [year, monthNumber] = month.split("-").map(Number);
  const leadingBlanks = new Date(year, monthNumber - 1, 1).getDay();
  const daysInMonth = new Date(year, monthNumber, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => month.slice(0, 8) + String(i + 1).padStart(2, "0"));

  return (
    <div className={className}>
      <p className="text-center font-display text-2xl leading-9 font-semibold">{title}</p>
      <div aria-hidden className="mx-auto mt-2 h-px w-10 bg-gold" />
      <div role="grid" aria-label={title} className="mt-4 grid grid-cols-7 gap-y-1 text-center">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday} role="columnheader" className="pb-2 text-[11px] font-semibold tracking-[0.15em] text-stone uppercase">
            {weekday}
          </span>
        ))}
        {Array.from({ length: leadingBlanks }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {days.map((day) => {
          const isEnd = day === checkIn || day === checkOut;
          const inRange = checkIn && rangeEnd && day > checkIn && day < rangeEnd;
          return (
            <div
              key={day}
              role="gridcell"
              aria-selected={isEnd}
              className={
                "relative " +
                (inRange ? "bg-parchment " : "") +
                // The stay's band runs from the check-in circle to the check-out circle
                (day === checkIn && rangeEnd ? "bg-linear-to-r from-transparent from-50% to-parchment to-50% " : "") +
                (day === rangeEnd && checkIn ? "bg-linear-to-l from-transparent from-50% to-parchment to-50% " : "")
              }
            >
              <button
                type="button"
                data-day={day}
                tabIndex={day === focusDay ? 0 : -1}
                disabled={day < today || (maxDay !== "" && day > maxDay)}
                aria-label={formatLongDate(day)}
                onClick={() => onPick(day)}
                onMouseEnter={() => onHover(day)}
                onFocus={() => onFocusDay(day)}
                className={
                  "relative mx-auto grid size-10 place-items-center rounded-full text-[15px] tabular-nums transition-[background-color,color,transform] duration-150 ease-out-strong active:scale-[0.97] disabled:cursor-not-allowed disabled:text-stone/40 " +
                  (isEnd ? "bg-dragon font-semibold text-white " : "enabled:hover:bg-line ") +
                  (day === rangeEnd && !isEnd ? "bg-line " : "")
                }
              >
                {Number(day.slice(8))}
                {day === today && !isEnd && <span aria-hidden className="absolute bottom-1.5 size-1 rounded-full bg-gold" />}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
