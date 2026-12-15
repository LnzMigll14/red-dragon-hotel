"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/ui/submit-button";
import { TextField } from "@/components/ui/text-field";
import { updateDetails } from "./actions";

export function DetailsForm({ fullName, phone }: { fullName: string; phone: string }) {
  const [state, action] = useActionState(updateDetails, null);

  return (
    <form action={action} className="flex flex-col gap-5">
      {/* React clears the form after an action, so it's filled back in from the result */}
      <TextField label="Full name" name="full_name" required maxLength={100} pattern=".*\S.*" autoComplete="name"
        defaultValue={state?.full_name ?? fullName} error="Enter your full name." />
      <TextField label="Phone (optional)" name="phone" type="tel" autoComplete="tel" pattern="\+?[\d\s\(\)\.\-]{7,20}"
        defaultValue={state?.phone ?? phone} error="Enter a phone number like +63 917 123 4567." />
      {state?.error && (
        <p role="alert" className="rounded border border-dragon/30 bg-white px-5 py-4 text-[15px]">{state.error}</p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton pendingLabel="Saving your details">Save changes</SubmitButton>
        <p role="status" className="text-[15px] text-stone">{state?.saved && "Your details are saved."}</p>
      </div>
    </form>
  );
}
