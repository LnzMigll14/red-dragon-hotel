import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountTabs } from "@/components/layout/account-tabs";
import { getProfile } from "@/lib/auth";
import { DetailsForm } from "./details-form";

export const metadata: Metadata = { title: "My details" };

export default function AccountPage() {
  return (
    <main className="site-container flex max-w-[1040px] flex-col gap-12 pt-32 pb-24">
      <div className="flex flex-col gap-6">
        <AccountTabs current="/account" />
        <h1 className="font-display text-4xl leading-[1.02] font-semibold md:text-[56px]">Your details</h1>
      </div>

      {/* The loading line waits 0.8s so a quick load never flashes it */}
      <Suspense fallback={<p className="min-h-[60svh] text-stone motion-safe:animate-rise motion-safe:[animation-delay:800ms]">Loading your details…</p>}>
        <Details />
      </Suspense>
    </main>
  );
}

async function Details() {
  const profile = await getProfile();
  if (!profile) redirect("/login?next=/account");

  return (
    <div className="grid gap-12 motion-safe:animate-rise lg:grid-cols-[minmax(0,1fr)_380px]">
      <DetailsForm key={profile.email} fullName={profile.full_name ?? ""} phone={profile.phone ?? ""} />

      <section aria-labelledby="sign-in-heading" className="flex h-fit flex-col gap-5 rounded border border-line bg-white p-6">
        <h2 id="sign-in-heading" className="font-display text-[28px] leading-tight font-semibold">Signing in</h2>
        <dl>
          <dt className="field-label">Email</dt>
          <dd className="mt-1 text-[15px] break-words">{profile.email}</dd>
        </dl>
        <Link href="/reset-password" className="self-start text-[15px] font-medium underline underline-offset-4">
          Change password
        </Link>
      </section>
    </div>
  );
}
