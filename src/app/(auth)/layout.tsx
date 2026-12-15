import Image from "next/image";
import { SiteNav } from "@/components/layout/site-nav";
import { isSignedIn } from "@/lib/auth";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteNav signedIn={isSignedIn()} />
      <main className="grid min-h-svh lg:grid-cols-2">
        <div className="flex flex-col justify-center px-6 pt-32 pb-16 md:px-8">
          <div className="mx-auto flex w-full max-w-[420px] flex-col gap-8">{children}</div>
        </div>
        <div className="relative hidden overflow-hidden lg:block">
          <Image src="/images/lounge.webp" alt="" fill sizes="50vw" className="object-cover motion-safe:animate-settle" />
        </div>
      </main>
    </>
  );
}
