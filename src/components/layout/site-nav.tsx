"use client";

import { Suspense, use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMotionValueEvent, useScroll } from "motion/react";
import { signOut } from "@/app/(auth)/actions";
import { LogoMark } from "@/components/ui/logo";
import { ADMIN_HOME, isUnder, type Role } from "@/lib/route-guard";

const NAV_LINKS = [
  { name: "Rooms & suites", href: "/rooms" },
  { name: "The hotel", href: "/#hotel" },
  { name: "My bookings", href: "/account/bookings" },
];

const barLink = "block rounded-full px-3 py-2 text-sm font-medium focus-visible:-outline-offset-2!";
const menuLink =
  "block rounded-2xl px-4 py-3 font-display text-2xl font-semibold transition-colors duration-150 ease-out-strong hover:bg-ink/6 aria-[current]:bg-ink/6 focus-visible:-outline-offset-2! nav-dark:hover:bg-ivory/12 nav-dark:aria-[current]:bg-ivory/12";

const COLLAPSE_AFTER = 150; // px scrolled down before the bar shrinks
const EXPAND_AFTER = 80; // px scrolled back up before it opens again
const CLOSE_MENU_AFTER = 40; // px scrolled either way before the phone menu closes

// Everything that changes size is a one-cell grid going between 0fr and 1fr, which CSS can animate to
// the content's own size. Transitions, not keyframes, so changing direction halfway stays smooth.
const glide = "ease-glide motion-reduce:transition-none";

// A floating glass pill. On desktop the links fold away while you scroll down and return when you scroll
// back up; "Book a room" always stays. On phones the pill grows into the menu.
export function SiteNav({ role }: { role: Promise<Role> }) {
  const [expanded, setExpanded] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollY } = useScroll();
  const lastY = useRef(0);
  const lowestY = useRef(0); // the furthest down since the last turn
  const menuOpenedAt = useRef(0);
  const header = useRef<HTMLElement>(null);
  const links = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useMotionValueEvent(scrollY, "change", (y) => {
    const goingDown = y > lastY.current;
    lastY.current = y;
    if (goingDown) lowestY.current = y;

    if (menuOpen && Math.abs(y - menuOpenedAt.current) > CLOSE_MENU_AFTER) setMenuOpen(false);
    if (goingDown && y > COLLAPSE_AFTER) setExpanded(false);
    else if (!goingDown && lowestY.current - y > EXPAND_AFTER) setExpanded(true);
  });

  function onMenuClick(e: React.MouseEvent) {
    if (window.matchMedia("(width < 48rem)").matches) {
      menuOpenedAt.current = scrollY.get();
      setMenuOpen(!menuOpen);
      return;
    }
    setExpanded(true);
    // Enter/Space "clicks" have detail 0. This button disappears, so hand keyboard focus to the links.
    if (e.detail === 0) requestAnimationFrame(() => links.current?.querySelector("a")?.focus());
  }

  // While the phone menu is open: close it on a click outside, or on Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenuOpen(false);
      menuButton.current?.focus(); // give keyboard users their place back
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <header ref={header} className="fixed inset-x-0 top-4 z-50 mx-auto w-fit">
      {/* The entrance animation has to be on this element: on a parent it would switch the glass blur off */}
      <nav
        aria-label="Main"
        data-open={menuOpen || undefined}
        className="group/nav motion-safe:animate-nav-in overflow-hidden rounded-3xl border border-line bg-ivory/80 text-ink shadow-[0_8px_24px_-12px_rgb(23_18_15/0.25)] backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color,color] duration-350 data-open:bg-ivory/95 nav-dark:border-ivory/20 nav-dark:bg-ink/65 nav-dark:text-ivory nav-dark:data-open:bg-ink/85 nav-dark:[&_:focus-visible]:outline-ivory!"
      >
        <div className="flex h-11.5 items-center justify-between whitespace-nowrap">
          <Link href="/" aria-label="Red Dragon Hotel, home" className="ml-1 block rounded-full focus-visible:-outline-offset-2!">
            <span className="block transition-[filter] duration-350 nav-dark:brightness-0 nav-dark:invert">
              <LogoMark eager />
            </span>
          </Link>

          {/* inert = not clickable or tabbable while folded away */}
          <div
            ref={links}
            inert={!expanded}
            className={`hidden transition-[grid-template-columns,opacity,filter] duration-500 md:grid ${glide} ${expanded ? "grid-cols-[1fr]" : "grid-cols-[0fr] opacity-0 blur-sm"}`}
          >
            <div className="min-w-0 overflow-hidden">
              <AtPath>{(pathname) => <BarLinks pathname={pathname} role={role} />}</AtPath>
            </div>
          </div>

          <Link
            href="/rooms"
            className="mx-1.5 block rounded-full bg-dragon px-4 py-2 text-sm font-semibold text-white transition-[scale,background-color] duration-150 ease-out-strong hover:bg-ember active:scale-[0.97]"
          >
            Book a room
          </Link>

          {/* Always there on phones; on desktop only while the links are folded away */}
          <div
            className={`grid grid-cols-[1fr] transition-[grid-template-columns,opacity,visibility] duration-500 ${glide} ${expanded ? "md:invisible md:grid-cols-[0fr] md:opacity-0" : ""}`}
          >
            <div className="min-w-0 overflow-hidden">
              <button
                ref={menuButton}
                type="button"
                onClick={onMenuClick}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                aria-label="Menu"
                className="grid size-11 cursor-pointer place-items-center rounded-full transition-[scale,background-color] duration-150 ease-out-strong hover:bg-ink/6 focus-visible:-outline-offset-2! active:scale-[0.94] nav-dark:hover:bg-ivory/12"
              >
                {/* Two lines that cross into an X */}
                <span aria-hidden className="relative block h-[8.5px] w-[18px] *:absolute *:inset-x-0 *:h-[1.5px] *:bg-current">
                  <span className={`top-0 transition-[translate,rotate] duration-400 group-data-open/nav:translate-y-[3.5px] group-data-open/nav:rotate-45 ${glide}`} />
                  <span className={`bottom-0 transition-[translate,rotate] duration-400 group-data-open/nav:-translate-y-[3.5px] group-data-open/nav:-rotate-45 ${glide}`} />
                </span>
              </button>
            </div>
          </div>
        </div>

        <div
          id="mobile-menu"
          inert={!menuOpen}
          className={`grid transition-[grid-template-columns,grid-template-rows] duration-500 md:hidden ${glide} ${menuOpen ? "grid-cols-[1fr] grid-rows-[1fr]" : "grid-cols-[0fr] grid-rows-[0fr]"}`}
        >
          <div className="min-h-0 min-w-0 overflow-hidden">
            <AtPath>{(pathname) => <MenuLinks pathname={pathname} role={role} close={() => setMenuOpen(false)} />}</AtPath>
          </div>
        </div>
      </nav>
    </header>
  );
}

type LinksProps = { pathname?: string; role: Promise<Role> };

// The desktop links, with one soft pill that glides to whichever link you point at, then back to the current page
function BarLinks({ pathname, role }: LinksProps) {
  const box = useRef<HTMLDivElement>(null);
  // moving: glide there. Otherwise it was hidden, so it fades in where it's needed instead of flying in.
  const [pill, setPill] = useState({ x: 0, width: 0, shown: false, moving: false });

  const pillTo = (link: HTMLElement | null | undefined) =>
    setPill((was) =>
      link ? { x: link.offsetLeft, width: link.offsetWidth, shown: true, moving: was.shown } : { ...was, shown: false },
    );
  const rest = () => pillTo(box.current?.querySelector<HTMLElement>("[aria-current]"));

  // Measures once straight away, then again if the links change width (fonts loading, "Sign in" → "Sign out")
  useEffect(() => {
    const observer = new ResizeObserver(() => pillTo(box.current?.querySelector<HTMLElement>("[aria-current]")));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, [pathname]);

  const follow = (e: React.SyntheticEvent) => {
    const link = (e.target as Element).closest<HTMLElement>("a, button");
    if (link) pillTo(link);
  };

  return (
    <div
      ref={box}
      onPointerOver={follow}
      onPointerLeave={rest}
      onFocus={follow}
      onBlur={rest}
      className="relative flex w-max gap-1 px-1"
    >
      <span
        aria-hidden
        style={{ width: pill.width, translate: `${pill.x}px` }}
        className={`pointer-events-none absolute inset-y-0 left-0 rounded-full bg-ink/8 duration-400 nav-dark:bg-ivory/16 ${glide} ${pill.shown ? "" : "opacity-0"} ${pill.moving ? "transition-[translate,width,opacity]" : "transition-opacity"}`}
      />
      {NAV_LINKS.map((link) => (
        <Link key={link.href} href={link.href} aria-current={current(pathname, link.href)} className={`relative ${barLink}`}>
          {link.name}
        </Link>
      ))}
      <AccountLink pathname={pathname} role={role} className={`relative ${barLink}`} />
    </div>
  );
}

// The phone menu's links, which come into focus one after another as the pill opens
function MenuLinks({ pathname, role, close }: LinksProps & { close: () => void }) {
  const item = (i: number) => ({
    style: { "--i": i } as React.CSSProperties,
    className: `translate-y-2.5 opacity-0 blur-sm transition-[opacity,filter,translate] duration-200 group-data-open/nav:translate-y-0 group-data-open/nav:opacity-100 group-data-open/nav:blur-none group-data-open/nav:delay-[calc(80ms+var(--i)*45ms)] group-data-open/nav:duration-500 ${glide}`,
  });

  return (
    <ul className="w-[calc(100vw-2rem)] max-w-sm p-2">
      {NAV_LINKS.map((link, i) => (
        <li key={link.href} {...item(i)}>
          <Link href={link.href} onClick={close} aria-current={current(pathname, link.href)} className={menuLink}>
            {link.name}
          </Link>
        </li>
      ))}
      <li {...item(NAV_LINKS.length)}>
        <AccountLink pathname={pathname} role={role} className={menuLink} onClick={close} />
      </li>
    </ul>
  );
}

// "page" on the page itself, "true" on pages below it: /rooms stays marked while you look at /rooms/deluxe
function current(pathname: string | undefined, href: string) {
  if (pathname === href) return "page";
  return pathname && isUnder(pathname, href) ? "true" : undefined;
}

// The current address is only known per request on pages like /rooms/[slug]. Reading it inside Suspense
// keeps the nav in the instant static shell; only the "current page" mark streams in.
function AtPath({ children }: { children: (pathname?: string) => React.ReactNode }) {
  return (
    <Suspense fallback={children()}>
      <ReadPath>{children}</ReadPath>
    </Suspense>
  );
}

function ReadPath({ children }: { children: (pathname: string) => React.ReactNode }) {
  return children(usePathname());
}

type AccountProps = LinksProps & { className: string; onClick?: () => void };

// "Sign in" or "Sign out", and the way back to the front desk for admins. The session is only known per request, so it streams in after the instant shell;
// until then an invisible "Sign in" holds the space.
function AccountLink(props: AccountProps) {
  return (
    <Suspense
      fallback={
        <span aria-hidden aria-current={current(props.pathname, "/login")} className={`${props.className} invisible`}>
          Sign in
        </span>
      }
    >
      <AccountLinkReady {...props} />
    </Suspense>
  );
}

function AccountLinkReady({ pathname, role, className, onClick }: AccountProps) {
  const who = use(role);
  if (!who)
    return (
      <Link href="/login" aria-current={current(pathname, "/login")} className={className} onClick={onClick}>
        Sign in
      </Link>
    );
  return (
    <>
      {who === "admin" && (
        <Link href={ADMIN_HOME} className={className} onClick={onClick}>
          Front desk
        </Link>
      )}
      <form action={signOut} onSubmit={onClick}>
        <button type="submit" className={`${className} w-full cursor-pointer text-left`}>Sign out</button>
      </form>
    </>
  );
}
