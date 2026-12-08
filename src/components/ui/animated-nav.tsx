"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useMotionValueEvent,
  useScroll,
  type Transition,
  type Variants,
} from "motion/react";

const navItems = [
  { name: "Rooms & suites", href: "/rooms" },
  { name: "The hotel", href: "/#hotel" },
  { name: "My bookings", href: "/account/bookings" },
  { name: "Sign in", href: "/login" },
];

const COLLAPSE_AFTER = 150; // px scrolled down before the bar shrinks
const EXPAND_AFTER = 80; // px scrolled back up before it opens again

// Same curve as --ease-out-strong in globals.css, so JS and CSS motion match
const easeOut: [number, number, number, number] = [0.23, 1, 0.32, 1];
// bounce: 0 = no overshoot, so the circle never squashes into an oval
const resize: Transition = { type: "spring", visualDuration: 0.3, bounce: 0 };

const bar: Variants = {
  expanded: {
    width: "auto",
    scale: 1,
    transition: { ...resize, delayChildren: 0.1, staggerChildren: 0.03 },
  },
  // links fade out first (all together), then the bar shrinks
  collapsed: {
    width: "3rem",
    scale: 1,
    transition: { ...resize, when: "afterChildren" },
  },
};
const item: Variants = {
  expanded: { opacity: 1, x: 0, transition: { duration: 0.2, ease: easeOut } },
  collapsed: {
    opacity: 0,
    x: -8,
    transition: { duration: 0.12, ease: easeOut },
  },
};
const icon: Variants = {
  expanded: { opacity: 0, scale: 0.9, transition: { duration: 0.1 } },
  collapsed: {
    opacity: 1,
    scale: 1,
    transition: { delay: 0.3, duration: 0.2, ease: easeOut },
  },
};
// Drops from the pill: comes from above and scales from its top edge. Exits faster than it enters.
const panel: Variants = {
  hidden: {
    opacity: 0,
    y: -8,
    scale: 0.97,
    transition: { duration: 0.15, ease: easeOut },
  },
  shown: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.2, ease: easeOut },
  },
};

export function AnimatedNav() {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(true);
  const { scrollY } = useScroll();
  const lastY = useRef(0);
  const collapsedAt = useRef(0);
  const homeLink = useRef<HTMLAnchorElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useMotionValueEvent(scrollY, "change", (y) => {
    if (expanded && y > lastY.current && y > COLLAPSE_AFTER) {
      setExpanded(false);
      setMenuOpen(false);
      collapsedAt.current = y;
    } else if (
      !expanded &&
      y < lastY.current &&
      collapsedAt.current - y > EXPAND_AFTER
    ) {
      setExpanded(true);
    }
    lastY.current = y;
  });

  function open(e: React.MouseEvent) {
    setExpanded(true);
    // Enter/Space "clicks" have detail 0. This button turns inert, so hand keyboard focus to the links.
    if (e.detail === 0) requestAnimationFrame(() => homeLink.current?.focus());
  }

  useEffect(() => {
    if (!menuOpen) return; // only listen while the menu is open
    const onPointerDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenuOpen(false);
      menuButton.current?.focus(); // give keyboard users their place back
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      // cleanup: React runs this when the menu closes, so the listeners don't pile up
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <MotionConfig reducedMotion="user">
      <header
        ref={headerRef}
        className="fixed left-1/2 top-4 z-50 -translate-x-1/2 motion-safe:animate-nav-in"
      >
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
          <div
            inert={!expanded}
            className="flex items-center gap-1 whitespace-nowrap pl-1 pr-1.5"
          >
            <motion.span variants={item}>
              <Link
                ref={homeLink}
                href="/"
                aria-label="Red Dragon Hotel, home"
                className="relative block size-11 overflow-hidden"
              >
                {/* shortcut: crops the dragon out of the full-logo PNG; swap for the SVG mark later */}
                <Image
                  src="/brand/logo-transparent.png"
                  alt=""
                  width={73}
                  height={73}
                  loading="eager"
                  className="absolute -left-[15px] -top-1 max-w-none"
                />
              </Link>
            </motion.span>

            {navItems.map((n) => (
              <motion.span
                key={n.href}
                variants={item}
                className="hidden md:block"
              >
                <Link
                  href={n.href}
                  aria-current={pathname === n.href ? "page" : undefined}
                  className="rounded-full px-3 py-2 text-sm font-medium text-stone transition-colors duration-150 ease-out-strong hover:text-ink aria-[current=page]:text-ink"
                >
                  {n.name}
                </Link>
              </motion.span>
            ))}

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
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                aria-label="Menu"
                className="grid size-11 cursor-pointer place-items-center rounded-full text-ink transition-[transform,background-color] duration-150 ease-out-strong hover:bg-parchment active:scale-[0.97]"
              >
                {menuOpen ? (
                  <X className="size-5" />
                ) : (
                  <Menu className="size-5" />
                )}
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
            onClick={open}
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
                className="absolute left-1/2 top-full mt-2 w-[calc(100vw-2rem)] max-w-sm -translate-x-1/2 origin-top rounded-3xl border border-line bg-ivory p-2 shadow-[0_16px_40px_-16px_rgb(23_18_15/0.3)] md:hidden"
              >
                <ul>
                  {navItems.map((n) => (
                    <li key={n.href}>
                      <Link
                        href={n.href}
                        onClick={() => setMenuOpen(false)}
                        aria-current={pathname === n.href ? "page" : undefined}
                        className="block rounded-2xl px-4 py-3 font-display text-2xl font-semibold transition-colors duration-150 ease-out-strong hover:bg-parchment aria-[current=page]:bg-parchment"
                      >
                        {n.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
      </header>
    </MotionConfig>
  );
}
