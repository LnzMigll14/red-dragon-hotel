"use client";

import { useEffect, useRef } from "react";

// Place inside a dark section at the top of a page (the section must be `relative`). While the section is
// behind the nav, the nav turns to smoky glass: <html data-nav="dark">, styled with nav-dark: classes.
export function DarkBehindNav() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const observer = new IntersectionObserver(([entry]) => {
      root.dataset.nav = entry.isIntersecting ? "dark" : "light";
    });
    observer.observe(ref.current!);
    return () => {
      observer.disconnect();
      root.dataset.nav = "light";
    };
  }, []);

  // Ends 40px early, so the change happens as the section's edge passes the middle of the nav
  return <span ref={ref} aria-hidden data-dark-behind-nav className="pointer-events-none absolute inset-x-0 top-0 bottom-10" />;
}
