"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/ui/submit-button";
import { TextField } from "@/components/ui/text-field";
import { requestPasswordReset } from "../actions";

export function ForgotForm() {
  const [state, action] = useActionState(requestPasswordReset, null);

  if (state?.sent) {
    return (
      <p role="status" className="rounded border border-line bg-white px-5 py-4 text-[15px] motion-safe:animate-rise">
        If <strong>{state.email}</strong> has an account, a link to choose a new password is on its way. It works for one hour.
      </p>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-5 motion-safe:animate-rise motion-safe:[animation-delay:70ms]">
      {state?.error && (
        <p role="alert" className="rounded border border-dragon/30 bg-white px-5 py-4 text-[15px]">{state.error}</p>
      )}
      <TextField label="Email" name="email" type="email" required autoComplete="email"
        defaultValue={state?.email} error="Enter an email like name@example.com." />
      <SubmitButton pendingLabel="Sending the link">Send me a link</SubmitButton>
    </form>
  );
}
