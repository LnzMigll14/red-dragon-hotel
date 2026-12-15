"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/ui/submit-button";
import { TextField } from "@/components/ui/text-field";
import { signUp } from "../actions";

export function SignupForm() {
  const [state, action] = useActionState(signUp, null);

  if (state?.sent) {
    return (
      <p role="status" className="motion-safe:animate-rise rounded border border-line bg-white px-5 py-4 text-[15px]">
        Check your email. We sent a link to <strong>{state.email}</strong> to finish creating your account.
        {/* Supabase sends nothing to an address that already has an account, and won't tell us, so cover both cases */}
        <span className="mt-2 block text-stone">No email? You may already have an account, so try signing in. Your first password is the one that counts.</span>
      </p>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-5 motion-safe:animate-rise motion-safe:[animation-delay:70ms]">
      {state?.error && (
        <div role="alert" className="grid grid-rows-[1fr] overflow-hidden [--gap:1.25rem] motion-safe:animate-unfold">
          <div className="min-h-0">
            <p className="rounded border border-dragon/30 bg-white px-5 py-4 text-[15px]">{state.error}</p>
          </div>
        </div>
      )}
      <TextField label="Full name" name="full_name" required maxLength={100} pattern=".*\S.*" autoComplete="name"
        defaultValue={state?.fullName} error="Enter your full name." />
      <TextField label="Email" name="email" type="email" required autoComplete="email"
        defaultValue={state?.email} error="Enter an email like name@example.com." />
      <TextField label="Password" name="password" type="password" required pattern=".{8,72}" autoComplete="new-password"
        error="Use 8 to 72 characters." />
      <SubmitButton pendingLabel="Creating your account">Create account</SubmitButton>
    </form>
  );
}
