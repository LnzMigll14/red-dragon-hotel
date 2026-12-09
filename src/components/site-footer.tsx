import Image from "next/image";
import Link from "next/link";
import { Clock, Mail, MapPin } from "lucide-react";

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
      { text: "Sign in", href: "/login" },
    ],
  },
];

const CONTACT = [
  { icon: MapPin, text: "Jade Gate Avenue, Old Harbour" },
  { icon: Mail, text: "stay@reddragon.example", href: "mailto:stay@reddragon.example" },
  { icon: Clock, text: "Front desk open day and night" },
];

const heading = "text-xs font-semibold uppercase tracking-[0.3em] text-dragon";
const link = "text-ink/75 underline-offset-4 transition-colors duration-150 hover:text-ink hover:underline";

export function SiteFooter() {
  return (
    <footer className="mt-16 rounded-t-xl bg-parchment">
      <div className="mx-auto max-w-[1296px] px-6 pb-8 pt-16 md:px-8 lg:pt-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div className="flex flex-col gap-6">
            <Link href="/" className="flex items-center gap-3 self-start" aria-label="Red Dragon Hotel, home">
              <span className="relative block size-11 overflow-hidden">
                {/* Same crop as the nav: the dragon out of the full-logo PNG */}
                <Image src="/brand/logo-transparent.png" alt="" width={73} height={73}
                  className="absolute -left-[15px] -top-1 max-w-none" />
              </span>
              <span className="flex flex-col gap-1">
                <span className="font-display text-[21px] font-semibold leading-none tracking-[0.14em]">RED DRAGON</span>
                <span className="text-[9px] font-semibold tracking-[0.5em] text-dragon">HOTEL</span>
              </span>
            </Link>
            <p className="max-w-xs leading-relaxed text-stone">
              Rooms and suites with a sense of occasion, a lounge for slow afternoons, and a front desk that never closes.
            </p>
          </div>

          <div className="grid gap-10 sm:grid-cols-3">
            {COLUMNS.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <p className={heading}>{col.title}</p>
                <ul className="mt-6 space-y-3.5 text-[15px]">
                  {col.links.map((l) => (
                    <li key={l.text}><Link href={l.href} className={link}>{l.text}</Link></li>
                  ))}
                </ul>
              </nav>
            ))}

            <div>
              <p className={heading}>Contact</p>
              <address className="mt-6 space-y-3.5 text-[15px] not-italic">
                {CONTACT.map(({ icon: Icon, text, href }) => (
                  <p key={text} className="flex items-start gap-2.5 text-ink/75">
                    <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-dragon" />
                    {href ? <a href={href} className={link}>{text}</a> : text}
                  </p>
                ))}
              </address>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap justify-between gap-4 border-t border-ink/15 pt-6 text-[13px] text-stone">
          <p>© 2026 Red Dragon Hotel</p>
          {/* CC BY and CC BY-SA require this credit while the stand-in photos are live */}
          <p className="max-w-[820px]">
            Stand-in photographs via Wikimedia Commons: slgckgc (CC BY 2.0), Pi3.124 (CC BY-SA 4.0),
            Matt @ PEK (CC BY-SA 2.0), Michael Gray (CC BY-SA 2.0), Xandrium, Paikan06, Nik Lanús,
            Carissa Gan (CC0).
          </p>
        </div>
      </div>
    </footer>
  );
}
