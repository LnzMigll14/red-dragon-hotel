"use client";

import { Suspense, useActionState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SubmitButton } from "@/components/ui/submit-button";
import { TextField } from "@/components/ui/text-field";
import { signIn } from "../actions";

export function LoginForm() {
  const [state, action] = useActionState(signIn, null);

  return (
    <form
      action={action}
      className="flex flex-col gap-5 motion-safe:animate-rise motion-safe:[animation-delay:70ms]"
    >
      <Suspense fallback={null}>
        <FromAddress />
      </Suspense>

      {state?.error && (
        <div
          role="alert"
          className="grid grid-rows-[1fr] overflow-hidden [--gap:1.25rem] motion-safe:animate-unfold"
        >
          <div className="min-h-0">
            <p className="rounded border border-dragon/30 bg-white px-5 py-4 text-[15px]">
              {state.error}
            </p>
          </div>
        </div>
      )}
      {/* React clears the form after an action, so the email is filled back in from the result */}
      <TextField
        label="Email"
        name="email"
        type="email"
        required
        autoComplete="email"
        defaultValue={state?.email}
        error="Enter an email like name@example.com."
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        error="Enter your password."
      />

      <Link
        href="/forgot-password"
        className="self-start text-sm font-medium underline underline-offset-4"
      >
        Forgot your password?
      </Link>

      <SubmitButton pendingLabel="Signing you in">Sign in</SubmitButton>
    </form>
  );
}

// What the address carries: the page to return to, and whether an email link failed
function FromAddress() {
  const params = useSearchParams();
  const next = params.get("next");

  return (
    <>
      {next && <input type="hidden" name="next" value={next} />}
      {params.get("error") === "link" && (
        <p
          role="alert"
          className="rounded border border-dragon/30 bg-white px-5 py-4 text-[15px]"
        >
          That link has expired or was already used. Sign in below and we&apos;ll
          send a new one if you need it, or choose &ldquo;Forgot your password?&rdquo;
        </p>
      )}
    </>
  );
}
