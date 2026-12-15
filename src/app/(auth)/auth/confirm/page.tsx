import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SubmitButton } from "@/components/ui/submit-button";
import { confirmLink } from "../../actions";
import { AutoSubmit } from "./auto-submit";

// same-origin keeps the token from other sites. "no-referrer" would also hide the origin from our own form, which Next.js then refuses
export const metadata: Metadata = { title: "One last step", robots: { index: false }, referrer: "same-origin" };

// The links in our emails land here. Mail apps open links to scan them, and the token works once,
// so opening the address alone doesn't spend it: the page sends the form itself once it runs in a browser.
// The button is there for when that doesn't happen
export default function ConfirmPage({ searchParams }: PageProps<"/auth/confirm">) {
  return (
    <Suspense fallback={null}>
      <Confirm searchParams={searchParams} />
    </Suspense>
  );
}

async function Confirm({ searchParams }: Pick<PageProps<"/auth/confirm">, "searchParams">) {
  const { token_hash, type } = await searchParams;
  if (typeof token_hash !== "string") redirect("/login?error=link");
  const recovery = type === "recovery";

  return (
    <>
      <h1 className="font-display text-4xl leading-[1.05] font-semibold md:text-5xl">
        {recovery ? "Checking your link" : "Confirming your email"}
      </h1>
      <form action={confirmLink} className="flex flex-col gap-5">
        <AutoSubmit />
        <input type="hidden" name="token_hash" value={token_hash} />
        <input type="hidden" name="type" value={recovery ? "recovery" : "email"} />
        <p className="text-[17px] text-ink/80">
          This only takes a moment. If nothing happens, press the button.
        </p>
        <SubmitButton pendingLabel="Checking your link">{recovery ? "Continue" : "Confirm my email"}</SubmitButton>
      </form>
    </>
  );
}
