import Link from "next/link";

const TABS = [
  { name: "My bookings", href: "/account/bookings" },
  { name: "My details", href: "/account" },
];

// Switches between the guest's own pages
export function AccountTabs({ current }: { current: "/account" | "/account/bookings" }) {
  return (
    <nav aria-label="My account" className="flex gap-6 border-b border-line text-[15px] font-medium">
      {TABS.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          aria-current={tab.href === current ? "page" : undefined}
          className="-mb-px border-b-2 border-transparent py-3 text-stone transition-colors duration-150 hover:text-ink aria-[current]:border-dragon aria-[current]:text-ink"
        >
          {tab.name}
        </Link>
      ))}
    </nav>
  );
}
