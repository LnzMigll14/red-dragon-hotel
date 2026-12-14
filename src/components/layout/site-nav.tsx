"use client";

import { Suspense, use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, type Transition, type Variants } from "motion/react";
import { LogoMark } from "@/components/ui/logo";
import { EASE_OUT } from "@/lib/motion";
import { signOut } from "@/app/(auth)/actions";

const NAV_LINKS = [
  { name: "Rooms & suites", href: "/rooms" },
  { name: "The hotel", href: "/#hotel" },
  { name: "My bookings", href: "/account/bookings" },
];

const barLink =
  "rounded-full px-3 py-2 text-sm font-medium text-stone transition-colors duration-150 ease-out-strong hover:text-ink aria-[current=page]:text-ink";
const menuLink =
  "block rounded-2xl px-4 py-3 font-display text-2xl font-semibold transition-colors duration-150 ease-out-strong hover:bg-parchment aria-[current=page]:bg-parchment";

const COLLAPSE_AFTER = 150; // px scrolled down before the bar shrinks
const EXPAND_AFTER = 80; // px scrolled back up before it opens again

// bounce: 0 = no overshoot, so the circle never squashes into an oval
const resize: Transition = { type: "spring", visualDuration: 0.3, bounce: 0 };

const bar: Variants = {
  expanded: { width: "auto", scale: 1, transition: { ...resize, delayChildren: 0.1, staggerChildren: 0.03 } },
  // links fade out first (all together), then the bar shrinks
  collapsed: { width: "3rem", scale: 1, transition: { ...resize, when: "afterChildren" } },
};
const item: Variants = {
  expanded: { opacity: 1, x: 0, transition: { duration: 0.2, ease: EASE_OUT } },
  collapsed: { opacity: 0, x: -8, transition: { duration: 0.12, ease: EASE_OUT } },
};
const icon: Variants = {
  expanded: { opacity: 0, scale: 0.9, transition: { duration: 0.1 } },
  collapsed: { opacity: 1, scale: 1, transition: { delay: 0.3, duration: 0.2, ease: EASE_OUT } },
};
// Drops from the pill: comes from above and scales from its top edge. Exits faster than it enters.
const panel: Variants = {
  hidden: { opacity: 0, y: -8, scale: 0.97, transition: { duration: 0.15, ease: EASE_OUT } },
  shown: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.2, ease: EASE_OUT } },
};

// A floating pill that shrinks to a circle while you scroll down, and opens again when you scroll back up
export function SiteNav({ signedIn }: { signedIn: Promise<boolean> }) {
  const [expanded, setExpanded] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollY } = useScroll();
  const lastY = useRef(0);
  const collapsedAt = useRef(0);
  const header = useRef<HTMLElement>(null);
  const homeLink = useRef<HTMLAnchorElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useMotionValueEvent(scrollY, "change", (y) => {
    if (expanded && y > lastY.current && y > COLLAPSE_AFTER) {
      setExpanded(false);
      setMenuOpen(false);
      collapsedAt.current = y;
    } else if (!expanded && y < lastY.current && collapsedAt.current - y > EXPAND_AFTER) {
      setExpanded(true);
    }
    lastY.current = y;
  });

  function expand(e: React.MouseEvent) {
    setExpanded(true);
    // Enter/Space "clicks" have detail 0. This button turns inert, so hand keyboard focus to the links.
    if (e.detail === 0) requestAnimationFrame(() => homeLink.current?.focus());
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
    <header ref={header} className="fixed top-4 left-1/2 z-50 -translate-x-1/2 motion-safe:animate-nav-in">
      <motion.nav
        aria-label="Main"
        initial={false}
        animate={expanded ? "expanded" : "collapsed"}
        variants={bar}
        whileHover={expanded ? undefined : { scale: 1.04 }}
        whileTap={expanded ? undefined : { scale: 0.96 }}
        className="relative flex h-12 items-center overflow-hidden rounded-full border border-line bg-ivory/85 shadow-[0_8px_24px_-12px_rgb(23_18_15/0.25)] backdrop-blur-md"
      >
        {/* Everything you see when it's open. inert = not clickable or tabbable while collapsed */}
        <div inert={!expanded} className="flex items-center gap-1 pr-1.5 pl-1 whitespace-nowrap">
          <motion.span variants={item}>
            <Link ref={homeLink} href="/" aria-label="Red Dragon Hotel, home" className="block">
              <LogoMark eager />
            </Link>
          </motion.span>

          {NAV_LINKS.map((link) => (
            <motion.span key={link.href} variants={item} className="hidden md:block">
              <NavLink href={link.href} className={barLink}>
                {link.name}
              </NavLink>
            </motion.span>
          ))}
          <motion.span variants={item} className="hidden md:block">
            <AccountLink signedIn={signedIn} className={barLink} />
          </motion.span>

          <motion.span variants={item}>
            <Link
              href="/rooms"
              className="block rounded-full bg-dragon px-4 py-2 text-sm font-semibold text-white transition-[transform,background-color] duration-150 ease-out-strong hover:bg-ember active:scale-[0.97]"
            >
              Book a room
            </Link>
          </motion.span>

          <motion.span variants={item} className="md:hidden">
            <button
              ref={menuButton}
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label="Menu"
              className="grid size-11 cursor-pointer place-items-center rounded-full text-ink transition-[transform,background-color] duration-150 ease-out-strong hover:bg-parchment active:scale-[0.97]"
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </motion.span>
        </div>

        {/* The circle's icon. Its own animate prop keeps it out of the links' stagger */}
        <motion.button
          type="button"
          variants={icon}
          initial={false}
          animate={expanded ? "expanded" : "collapsed"}
          inert={expanded}
          onClick={expand}
          aria-label="Show navigation"
          className="absolute inset-0 grid cursor-pointer place-items-center text-ink"
        >
          <Menu className="size-5" />
        </motion.button>
      </motion.nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            variants={panel}
            initial="hidden"
            animate="shown"
            exit="hidden"
            className="absolute top-full left-1/2 mt-2 w-[calc(100vw-2rem)] max-w-sm origin-top -translate-x-1/2 rounded-3xl border border-line bg-ivory p-2 shadow-[0_16px_40px_-16px_rgb(23_18_15/0.3)] md:hidden"
          >
            <ul>
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <NavLink href={link.href} onClick={() => setMenuOpen(false)} className={menuLink}>
                    {link.name}
                  </NavLink>
                </li>
              ))}
              <li>
                <AccountLink signedIn={signedIn} className={menuLink} onClick={() => setMenuOpen(false)} />
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

type LinkProps = React.ComponentProps<typeof Link> & { href: string };

// The current address is only known per request on pages like /rooms/[slug]. Reading it inside
// Suspense keeps the nav in the instant static shell; only the "current page" mark streams in.
function NavLink(props: LinkProps) {
  return (
    <Suspense fallback={<Link {...props} />}>
      <CurrentPageLink {...props} />
    </Suspense>
  );
}

function CurrentPageLink(props: LinkProps) {
  const pathname = usePathname();
  return <Link {...props} aria-current={pathname === props.href ? "page" : undefined} />;
}

type AccountProps = { signedIn: Promise<boolean>; className: string; onClick?: () => void };

// "Sign in" or "Sign out". The session is only known per request, so it streams in after the instant shell;
// until then an invisible "Sign in" holds the space.
function AccountLink(props: AccountProps) {
  return (
    <Suspense fallback={<span aria-hidden className={`${props.className} invisible`}>Sign in</span>}>
      <AccountLinkReady {...props} />
    </Suspense>
  );
}

function AccountLinkReady({ signedIn, className, onClick }: AccountProps) {
  if (!use(signedIn)) return <NavLink href="/login" className={className} onClick={onClick}>Sign in</NavLink>;
  return (
    <form action={signOut} onSubmit={onClick}>
      <button type="submit" className={`${className} w-full cursor-pointer text-left`}>Sign out</button>
    </form>
  );
}
