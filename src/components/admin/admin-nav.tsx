"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Rooms and Today join this list when their pages exist
const LINKS = [{ name: "Bookings", href: "/admin/bookings" }];

const item = "rounded-sm px-3 py-2.5 transition-colors duration-150 hover:bg-line/60";

export function AdminNav() {
  const path = usePathname();

  return (
    <nav aria-label="Admin" className="flex flex-wrap gap-1 text-sm font-medium lg:flex-col">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={path.startsWith(link.href) ? "page" : undefined}
          className={`${item} aria-[current]:bg-ink aria-[current]:text-ivory`}
        >
          {link.name}
        </Link>
      ))}
      <Link href="/" className={`${item} text-stone`}>
        View guest site
      </Link>
    </nav>
  );
}