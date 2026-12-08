import Image from "next/image";
import Link from "next/link";


// Underline that draws in from the left on hover (Tailwind v4 applies hover only on devices with a mouse)
const navLink =
  "py-3 bg-[linear-gradient(currentColor,currentColor)] bg-no-repeat bg-[position:0_100%] " +
  "bg-[length:0%_1px] hover:bg-[length:100%_1px] transition-[background-size] duration-200 ease-out-strong";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-ivory">
      <div className="mx-auto flex max-w-[1296px] items-center justify-between gap-4 px-6 py-3.5 md:px-8">
        <Link href="/" aria-label="Red Dragon Hotel, home" className="flex items-center gap-3">
          {/* shortcut: crops the dragon out of the full-logo PNG; replace with the SVG mark once it's redrawn */}
          <span className="relative block size-11 overflow-hidden">
            <Image
              src="/brand/logo-transparent.png"
              alt=""
              width={73}
              height={73}
              priority
              className="absolute -left-[15px] -top-1 max-w-none"
            />
          </span>
          <span className="flex flex-col gap-[3px]">
            <span className="font-display text-[21px] font-semibold leading-none tracking-[0.14em]">
              RED DRAGON
            </span>
            <span className="text-[9px] font-semibold tracking-[0.5em] text-dragon">HOTEL</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden gap-7 text-[15px] font-medium md:flex">
          <Link href="/rooms" className={navLink}>Rooms &amp; suites</Link>
          <Link href="/#hotel" className={navLink}>The hotel</Link>
          <Link href="/account/bookings" className={navLink}>My bookings</Link>
        </nav>

        <div className="flex gap-2.5">
          <Link
            href="/login"
            className="hidden rounded-sm border border-ink px-[18px] py-3 text-[15px] font-medium
                       transition-[transform,background-color,color] duration-150 ease-out-strong
                       hover:bg-ink hover:text-ivory active:scale-[0.97] sm:block"
          >
            Sign in
          </Link>
          <Link
            href="/rooms"
            className="rounded-sm bg-dragon px-[22px] py-3 text-[15px] font-semibold text-white
                       transition-[transform,background-color] duration-150 ease-out-strong
                       hover:bg-ember active:scale-[0.97]"
          >
            Book a room
          </Link>
        </div>
      </div>
    </header>
  );
}