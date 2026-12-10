import { ViewTransition } from "react";

const STEPS = ["Room", "Details", "Confirmed"];

// current: 0 = room, 1 = details, 2 = confirmed.
// Render it outside the page's Suspense: it is then part of the instant page shell, so it is on
// screen in the same frame as the old page and the two can be matched up. Named, it holds its
// place between booking pages while the dark marker slides to the next step (globals.css, "Booking flow").
export function BookingSteps({ current }: { current: number }) {
  return (
    <ViewTransition name="booking-steps" share="step-morph" default="none">
      <ol aria-label="Booking steps" className="flex flex-wrap items-center gap-2 text-sm">
        {STEPS.map((label, i) => (
          <li
            key={label}
            aria-current={i === current ? "step" : undefined}
            className={`relative isolate flex items-center gap-2 rounded-full px-3 py-1.5 aria-[current=step]:text-ivory ${i < current ? "text-ink" : "text-stone"}`}
          >
            {i === current && (
              <ViewTransition name="booking-step-marker" share="step-marker" default="none">
                <span aria-hidden className="absolute inset-0 -z-10 rounded-full bg-ink" />
              </ViewTransition>
            )}
            <span className="grid size-5 place-items-center rounded-full border border-current text-xs">
              {i < current ? "✓" : i + 1}
            </span>
            {label}
          </li>
        ))}
      </ol>
    </ViewTransition>
  );
}

// Wraps a booking page so it leaves to the left and the next one arrives from the right: the guest
// is moving forward. It must be the page's outermost element, since React only animates the
// outermost <ViewTransition> of a page coming or going. Wrapping the content inside the page's
// Suspense too makes content that streams in after the page arrive the same way.
// "none" for anything else, like a refresh.
export function StepContent({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="step-in" exit="step-out" default="none">
      {children}
    </ViewTransition>
  );
}
