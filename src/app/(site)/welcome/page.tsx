import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { DarkBehindNav } from "@/components/layout/dark-behind-nav";
import { getFirstName } from "@/lib/auth";
import { safeNext } from "@/lib/route-guard";

export const metadata: Metadata = { title: "Welcome", robots: { index: false } };

// Where the link in the confirmation email lands. proxy.ts sends signed-out visitors to sign in first
export default function WelcomePage() {
  return (
    <main className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-ink text-ivory">
      <Image
        src="/images/hero-lobby-dusk.webp"
        alt=""
        fill
        sizes="100vw"
        preload
        className="-z-10 object-cover object-[72%_40%] motion-safe:animate-settle motion-safe:[animation-duration:3200ms] md:object-[50%_40%]"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-ink/75" />
      <DarkBehindNav />
      <Suspense fallback={null}>
        <Welcome />
      </Suspense>
    </main>
  );
}

// One sequence: the ring draws, the check lands and sends out a ripple, then the words come into focus
async function Welcome() {
  const name = await getFirstName();
  const stay = (await cookies()).get("rd-stay")?.value; // set by proxy.ts when checkout sent them to sign in
  const words = name ? ["Welcome,", name] : ["Welcome"];

  return (
    <div className="site-container flex flex-col items-center py-32 text-center">
      <div className="relative mb-10">
        <span aria-hidden className="absolute inset-0 rounded-full border border-gold opacity-0 motion-safe:animate-ripple" />
        <svg width="88" height="88" viewBox="0 0 72 72" aria-hidden fill="none" className="text-gold">
          <circle cx="36" cy="36" r="35" pathLength={1} stroke="currentColor" strokeWidth="1.25" className="origin-center -rotate-90 [stroke-dasharray:1_2] motion-safe:animate-draw" />
          <path d="M23 37 L32 46 L50 28" pathLength={1} stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" className="[stroke-dasharray:1_2] motion-safe:animate-tick" />
        </svg>
      </div>

      <p role="status" className="eyebrow text-[#E9C9A0] motion-safe:animate-focus-in motion-safe:[animation-delay:800ms]">
        Your email is verified
      </p>
      <h1 className="mt-6 max-w-full font-display text-6xl leading-none font-semibold tracking-[-0.01em] wrap-anywhere md:text-8xl">
        {words.map((word, i) => (
          <span key={i}>
            {i > 0 && " "}
            <span className="inline-block max-w-full motion-safe:animate-focus-in" style={{ animationDelay: `${920 + i * 140}ms` }}>
              {word}
            </span>
          </span>
        ))}
      </h1>
      <p className="mt-7 max-w-[460px] text-lg text-balance text-ivory/85 motion-safe:animate-focus-in motion-safe:[animation-delay:1250ms]">
        Your account is ready and you&apos;re signed in. All that&apos;s left is choosing your room.
      </p>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 motion-safe:animate-focus-in motion-safe:[animation-delay:1400ms]">
        <Link href={stay ? safeNext(stay) : "/rooms"} className="button-primary">
          {stay ? "Continue your booking" : "Find your room"}
        </Link>
        <Link href="/" className="inline-flex min-h-12 items-center font-semibold underline decoration-ivory/40 underline-offset-8 transition-colors duration-150 hover:decoration-ivory">
          Explore the hotel
        </Link>
      </div>
    </div>
  );
}
