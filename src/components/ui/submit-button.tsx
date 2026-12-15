"use client";

import { LoaderCircle } from "lucide-react";
import { useFormStatus } from "react-dom";

type Props = { children: React.ReactNode; pendingLabel: string };

// While the form is sending, the label gives way to a spinner and a second press is ignored.
// The label stays in the layout (only hidden), so the button keeps its width.
export function SubmitButton({ children, pendingLabel }: Props) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" aria-disabled={pending} className="button-primary relative self-start aria-disabled:pointer-events-none cursor-pointer">
      <span className={`transition-opacity duration-150 ${pending ? "opacity-0" : ""}`}>{children}</span>
      {pending && (
        <span className="absolute inset-0 grid place-items-center">
          <LoaderCircle aria-hidden className="size-5 animate-spin" />
          <span className="sr-only">{pendingLabel}</span>
        </span>
      )}
    </button>
  );
}
