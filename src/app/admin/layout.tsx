import type { Metadata } from "next";
import { signOut } from "@/app/(auth)/actions";
import { AdminNav } from "@/components/admin/admin-nav";
import { LogoMark } from "@/components/ui/logo";

export const metadata: Metadata = { robots: { index: false } };

// The front desk's own frame: a side menu on wide screens, a bar on top on small ones.
// proxy.ts only lets admins in, and the database checks again before it shows or changes anything
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-svh bg-white lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line bg-parchment px-4 py-3 lg:sticky lg:top-0 lg:h-svh lg:flex-col lg:items-stretch lg:gap-7 lg:border-r lg:border-b-0 lg:py-5">
        <div className="flex items-center gap-2.5 whitespace-nowrap">
          <LogoMark eager />
          <div className="flex flex-col gap-1">
            <span className="font-display text-[17px] leading-none font-semibold tracking-[0.14em]">RED DRAGON</span>
            <span className="text-[10px] leading-none font-semibold tracking-[0.3em] text-stone">FRONT DESK</span>
          </div>
        </div>
        <AdminNav />
        <form action={signOut} className="ml-auto lg:mt-auto lg:ml-0">
          <button type="submit" className="w-full cursor-pointer rounded-sm px-3 py-2.5 text-left text-sm font-medium text-stone transition-colors duration-150 hover:bg-line/60">
            Sign out
          </button>
        </form>
      </aside>
      <main className="flex min-w-0 flex-col gap-5 px-4 pt-8 pb-16 md:px-10">{children}</main>
    </div>
  );
}