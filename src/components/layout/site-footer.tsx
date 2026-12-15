import Link from "next/link";
import { Clock, Mail, MapPin } from "lucide-react";
import { LogoMark } from "@/components/ui/logo";
import { HOTEL } from "@/lib/hotel";

const COLUMNS = [
  {
    title: "Stay",
    links: [
      { text: "Rooms & suites", href: "/rooms" },
      { text: "The hotel", href: "/#hotel" },
      { text: "Find us", href: "/#visit" },
    ],
  },
  {
    title: "Your booking",
    links: [
      { text: "Book a room", href: "/rooms" },
      { text: "My bookings", href: "/account/bookings" },
      { text: "My details", href: "/account" },
      { text: "Sign in", href: "/login" },
    ],
  },
];

const CONTACT = [
  { icon: MapPin, text: `${HOTEL.street}, ${HOTEL.district}` },
  { icon: Mail, text: HOTEL.email, href: `mailto:${HOTEL.email}` },
  { icon: Clock, text: "Front desk open day and night" },
];

const link = "text-ink/75 underline-offset-4 transition-colors duration-150 hover:text-ink hover:underline";

export function SiteFooter() {
  return (
    <footer className="mt-16 rounded-t-xl bg-parchment">
      <div className="site-container pt-16 pb-8 lg:pt-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div className="flex flex-col gap-6">
            <Link href="/" aria-label="Red Dragon Hotel, home" className="flex items-center gap-3 self-start">
              <LogoMark />
              <span className="flex flex-col gap-1">
                <span className="font-display text-[21px] leading-none font-semibold tracking-[0.14em]">RED DRAGON</span>
                <span className="text-[9px] font-semibold tracking-[0.5em] text-dragon">HOTEL</span>
              </span>
            </Link>
            <p className="max-w-xs leading-relaxed text-stone">
              Rooms and suites with a sense of occasion, a lounge for slow afternoons, and a front desk that never closes.
            </p>
          </div>

          <div className="grid gap-10 sm:grid-cols-3">
            {COLUMNS.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <p className="eyebrow text-dragon">{column.title}</p>
                <ul className="mt-6 space-y-3.5 text-[15px]">
                  {column.links.map((item) => (
                    <li key={item.text}>
                      <Link href={item.href} className={link}>
                        {item.text}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            <div>
              <p className="eyebrow text-dragon">Contact</p>
              <address className="mt-6 space-y-3.5 text-[15px] not-italic">
                {CONTACT.map(({ icon: Icon, text, href }) => (
                  <p key={text} className="flex items-start gap-2.5 text-ink/75">
                    <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-dragon" />
                    {href ? (
                      <a href={href} className={link}>
                        {text}
                      </a>
                    ) : (
                      text
                    )}
                  </p>
                ))}
              </address>
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-ink/15 pt-6 text-[13px] text-stone">
          <p>© 2026 Red Dragon Hotel</p>
        </div>
      </div>
    </footer>
  );
}
