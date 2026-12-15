"use client";

import { useActionState } from "react";
import Link from "next/link";
import { SubmitButton } from "@/components/ui/submit-button";
import { TextField } from "@/components/ui/text-field";
import { resetPassword } from "../actions";

export function ResetForm() {
  const [state, action] = useActionState(resetPassword, null);

  if (state?.done) {
    return (
      <div role="status" className="flex flex-col items-start gap-6 motion-safe:animate-rise">
        <p className="text-[17px] text-ink/80">Your password is changed, and you&apos;re signed in.</p>
        <Link href="/rooms" className="button-primary">Find a room</Link>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-5 motion-safe:animate-rise motion-safe:[animation-delay:70ms]">
      {state?.error && (
        <p role="alert" className="rounded border border-dragon/30 bg-white px-5 py-4 text-[15px]">{state.error}</p>
      )}
      <TextField label="New password" name="password" type="password" required pattern=".{8,72}" autoComplete="new-password"
        error="Use 8 to 72 characters." />
      <SubmitButton pendingLabel="Saving your password">Save new password</SubmitButton>
    </form>
  );
}
