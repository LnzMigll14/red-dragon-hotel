"use client";

import { CircleAlert } from "lucide-react";
import { useId, useState } from "react";

type Props = Omit<React.ComponentProps<"input">, "id" | "className"> & {
  label: string;
  // Shown under the field in place of the browser's grey bubble
  error: string;
};

// A labelled input whose validation message is written in the hotel's voice and colours.
// The browser still checks required/type/minLength; this only changes how a failure looks.
export function TextField({ label, error, ...input }: Props) {
  const id = useId();
  const [invalid, setInvalid] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[15px] font-medium">
        {label}
      </label>
      <input
        {...input}
        id={id}
        aria-invalid={invalid}
        aria-describedby={invalid ? `${id}-error` : undefined}
        onInvalid={(e) => {
          e.preventDefault(); // hides the bubble; the form still refuses to submit
          setInvalid(true);
          // Only the first bad field takes focus, the way the browser would ("input": a fieldset matches :invalid too)
          if (e.currentTarget.form?.querySelector("input:invalid") === e.currentTarget) e.currentTarget.focus();
        }}
        // Check once the guest leaves a field they typed in, then clear the message as soon as it's fixed
        onBlur={(e) => e.currentTarget.value && setInvalid(!e.currentTarget.validity.valid)}
        onInput={(e) => invalid && setInvalid(!e.currentTarget.validity.valid)}
        // scroll-mt keeps a focused field clear of the floating nav
        className="h-12 scroll-mt-32 rounded-sm border border-[#CFC5B5] bg-white px-4 text-base font-normal transition-colors duration-150 aria-invalid:border-dragon"
      />
      {invalid && (
        <div className="grid grid-rows-[1fr] overflow-hidden [--gap:0.5rem] motion-safe:animate-unfold">
          <p id={`${id}-error`} className="flex min-h-0 items-center gap-2 text-sm text-dragon">
            <CircleAlert aria-hidden className="size-4 shrink-0" />
            {error}
          </p>
        </div>
      )}
    </div>
  );
}
