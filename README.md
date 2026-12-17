# Red Dragon Hotel

A hotel reservation and management system for a single premium hotel. Guests browse rooms, pick dates and book online; the front desk runs arrivals, departures and payments from an admin panel.

It is a portfolio project built to behave like a live product: real database rules, real sign-in, Stripe payments in **test mode** and real booking emails. No real money moves. The hotel, its address and its email are fictional.

![Home page: the hotel's lobby at dusk under crystal chandeliers, with the headline "Rooms and suites with a sense of occasion" and a search form for dates and guests](docs/screenshots/home.webp)

> **Status:** in progress. Guests can create an account, search for a free room, book it (paying at the hotel), and view or cancel their stays. At the front desk, admins can check guests in and out, take payment and cancel. Card payments and the rest of the admin panel are next; see the [roadmap](#roadmap).

## Contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Design system](#design-system)
- [Database and security](#database-and-security)
- [Testing](#testing)
- [Roadmap](#roadmap)
- [Credits](#credits)

## Screenshots

### Choosing dates

One calendar covers the whole stay. It shows two months side by side, marks the stay as a band from check-in to check-out, and keeps a running count of nights. The red bar under the form shows which date you are picking.

![Date picker open above the search form, with 28 December to 3 January selected and the summary "Mon 28 Dec – Sun 3 Jan · 6 nights"](docs/screenshots/date-picker.webp)

### Rooms and suites

![Four room cards, Standard, Deluxe, Family and Dragon Suite, each with a photo, capacity, short description and price per night](docs/screenshots/rooms.webp)

### The hotel

![The hotel section: a headline about the lounge and bath, four quick facts, and a photo mosaic of the lounge, a marble bathroom and breakfast](docs/screenshots/the-hotel.webp)

### Find us and footer

![Find us section with the address set large in red and ink, arrival times, a Get directions button, and the footer with links and contact details](docs/screenshots/find-us.webp)

### On a phone

The navigation folds into a menu, the form stacks, and the calendar becomes a bottom sheet.

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/mobile-home.webp" width="240" alt="Home page on a phone with the stacked search form"></td>
    <td align="center"><img src="docs/screenshots/mobile-menu.webp" width="240" alt="Phone menu open, listing Rooms and suites, The hotel, My bookings and Sign in"></td>
    <td align="center"><img src="docs/screenshots/mobile-date-picker.webp" width="240" alt="Calendar as a bottom sheet with 18 to 22 December selected, 4 nights"></td>
  </tr>
  <tr>
    <td align="center">Home</td>
    <td align="center">Menu</td>
    <td align="center">Date picker</td>
  </tr>
</table>

## Features

### Built

- **Home page**: full-screen hero, rooms preview, hotel highlights and location, with scroll-triggered reveals.
- **Search form**: date range picker plus a guest stepper (1–5 guests). It won't search until both dates are set.
- **Date range picker**:
  - Two months on tablet and desktop, a bottom sheet on phones.
  - Hover previews the stay and its nights.
  - Full keyboard support: arrow keys move between days and across months, Escape closes, and focus returns to the field.
  - "Today" is Manila time, so a guest abroad can't book a day that is already over at the hotel.
- **Floating navigation**: a glass pill that folds its links away while you scroll down and opens again when you scroll back up, with "Book a room" always in reach. It turns to smoky glass over dark sections, and on phones it grows into the menu.
- **Accounts**: sign-up with email confirmation, sign-in, password reset, and a page to change name and phone. The emails carry the hotel's branding.
- **Availability search**: shows only room types with a room free for the whole stay and big enough for the party.
- **Booking**: room, details, confirmation. The database picks the room and works out the price. Guests pay at the hotel for now. A confirmation email follows, and another if the stay is cancelled.
- **My bookings**: upcoming and past stays, with free cancellation until the day before arrival.
- **Front desk** (`/admin/bookings`, admins only): every booking, with search and a status filter. Admins confirm, check in, check out, mark as paid and cancel; the database refuses skipped steps.
- **Database**:
  - Tables for profiles, room types, rooms, bookings and reviews.
  - A constraint that makes double-booking a room impossible.
  - Row Level Security on every table.
- **Accessibility**:
  - Every animation respects the visitor's reduced-motion setting.
  - One visible focus ring everywhere.
  - Labelled landmarks and dialogs, and descriptive alt text.

### Planned

**Guests**
- Pay online with Stripe test cards.
- Review a stay after check-out.

**Admins**
- Manage room types and their photos, and the physical rooms.
- See occupancy, arrivals, departures and monthly revenue.

## Tech stack

| Area | Tools |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Server Components, Server Actions), React 19, TypeScript |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) with brand tokens in CSS |
| Motion | [Motion](https://motion.dev) for interactive animation, CSS keyframes for entrances |
| Database and auth | [Supabase](https://supabase.com): Postgres, Auth, Storage, Row Level Security |
| Payments | [Stripe](https://stripe.com) Checkout in test mode |
| Email | [Resend](https://resend.com) |
| Validation | [zod](https://zod.dev) at every server-action boundary |
| Testing | [Vitest](https://vitest.dev) (TypeScript), pgTAP via `supabase test db` (SQL), [Playwright](https://playwright.dev) (end to end, planned) |
| Icons | [Lucide](https://lucide.dev) |

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org) 22.12 or newer
- [Docker Desktop](https://www.docker.com/products/docker-desktop/), which runs Supabase locally
- [Stripe CLI](https://docs.stripe.com/stripe-cli), only once you work on payments

### 1. Install

```bash
git clone https://github.com/LnzMigll14/red-dragon-hotel.git
cd red-dragon-hotel
npm install
```

### 2. Start the local database

With Docker Desktop open:

```bash
npx supabase start
```

The first run downloads images for a few minutes, then applies the migrations in `supabase/migrations` and adds the rooms from `supabase/seed.sql`. It prints an API URL, an anon key and a service-role key: you need them in the next step.

| Local tool | Address |
|---|---|
| Supabase Studio (browse the database) | http://127.0.0.1:54323 |
| Mailpit (every email lands here while the database is local) | http://127.0.0.1:54324 |

### 3. Environment variables

Copy `.env.example` to `.env.local` and fill it in. `.env.local` is git-ignored: never commit it.

| Variable | What it is |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | API URL from `supabase start` (locally `http://127.0.0.1:54321`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key from `supabase start`; safe in the browser, because RLS guards the data |
| `SUPABASE_SERVICE_ROLE_KEY` | Service-role key; bypasses RLS, so it is used on the server only |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` in development |
| `STRIPE_SECRET_KEY` | Stripe **test** secret key (`sk_test_…`) |
| `STRIPE_WEBHOOK_SECRET` | Signing secret from `stripe listen` (`whsec_…`) |
| `RESEND_API_KEY` | Resend API key, for booking emails once the database is live |
| `EMAIL_FROM` | Sender address, e.g. `onboarding@resend.dev` |

Only variables that start with `NEXT_PUBLIC_` reach the browser.

### 4. Run it

```bash
npm run dev
```

Open http://localhost:3000.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build, including the type check |
| `npm start` | Serve the production build |
| `npm test` | Unit tests (Vitest) |
| `npm run lint` | ESLint |
| `npx supabase test db` | Database tests (pgTAP) |
| `npx supabase db reset` | Rebuild the **local** database from the migrations and seed data. Deletes local accounts and bookings |

A longer walkthrough, with what to learn at each step, is in [docs/GETTING-STARTED.md](docs/GETTING-STARTED.md).

## Project structure

```
src/
  app/                    routes
    (site)/               the public site, booking and account pages, wrapped in the nav and footer
    (auth)/               sign-up, sign-in and password reset
    auth/confirm/         where the links in our emails land
    admin/                the front desk: bookings
    globals.css           brand colours, fonts, animations and shared utilities
    layout.tsx            fonts, metadata and the motion provider
  components/
    layout/               nav, footer, account tabs
    home/                 hero, rooms-preview, the-hotel, find-us
    rooms/                room cards and search results
    booking/              search form, date picker, checkout steps, booking card, cancel form
    admin/                front desk menu, booking rows and their buttons
    ui/                   logo mark, form field, submit button, error screen, scroll reveal
    motion-provider.tsx   makes every animation respect reduced motion
  lib/                    plain TypeScript, no React
    dates.ts              "YYYY-MM-DD" date helpers: nights, todayISO, formatting
    money.ts              formatPHP: centavos to "₱2,500.00"
    hotel.ts              address, email and check-in times, in one place
    rooms.ts              room types and availability, from Supabase
    bookings.ts           the guest's stays, and what can be cancelled
    auth.ts               who is signed in, and their details
    search.ts             reads and checks the dates and guests in the address
    route-guard.ts        which pages need sign-in or the admin role
    errors.ts             database errors in plain words
    supabase/             the Supabase client for the server
    motion.ts             the shared easing curve
  proxy.ts                refreshes the session and guards pages
tests/unit/               Vitest tests
supabase/
  migrations/             schema, Row Level Security and booking functions, as SQL
  seed.sql                the room types and rooms
  templates/              the branded account emails
  tests/                  pgTAP database tests
docs/
  superpowers/specs/      the design spec: users, domain rules, security, brand
  superpowers/plans/      the build plan, task by task
  prototype/              HTML prototypes of every screen
  screenshots/            the images in this README
public/                   images and brand files
```

## Design system

The brand direction is **Imperial**: calm, warm and premium through restraint. Red is used sparingly, and gold only for thin ornament.

### Colours

| Token | Hex | Use |
|---|---|---|
| `dragon` | `#B3131C` | Logo, primary buttons, rules |
| `ember` | `#7A0D13` | Hover and pressed red |
| `ink` | `#17120F` | Text |
| `ivory` | `#FBF8F1` | Page background |
| `parchment` | `#F3EDE2` | Alternate section background |
| `stone` | `#6B625A` | Secondary text |
| `line` | `#E6DED0` | Borders |
| `gold` | `#B08D4A` | Thin ornament only, never text |

Each token becomes a Tailwind class: `bg-dragon`, `text-ink`, `border-line` and so on.

### Type

- **Cormorant Garamond 600** for display headings.
- **Inter** for body text and UI.
- Labels are small uppercase Inter with wide letter-spacing.

### Shared utilities

Defined in `src/app/globals.css`:

| Class | What it does |
|---|---|
| `site-container` | The 1296px content column, with 24px side padding (32px from tablet up) |
| `eyebrow` | Small tracked capitals above a heading; pair it with a colour such as `text-dragon` |
| `field-label` | The label above a form field's value |

### Motion

- One easing curve, `cubic-bezier(0.23, 1, 0.32, 1)`. It is `ease-out-strong` in CSS and `EASE_OUT` in TypeScript.
- Buttons press down to 97% scale.
- Content fades up as it scrolls into view, and photos are uncovered top to bottom.
- All of it switches off when the visitor asks for reduced motion.

## Database and security

| Table | Holds |
|---|---|
| `profiles` | One row per user, with their role: `guest` or `admin` |
| `room_types` | Sellable types, such as "Dragon Suite": price per night, capacity, amenities, photos |
| `rooms` | Physical units, such as room 101, each of one type, `available` or `maintenance` |
| `bookings` | Who stays where and when, with status and payment status |
| `reviews` | One per checked-out booking, rated 1–5 |

### Booking rules

- **Money:** prices are stored as whole centavos in PHP. The database computes totals; it never accepts them from the browser.
- **No double bookings:** an exclusion constraint stops two active bookings overlapping on the same room. Stays are half-open ranges, so one guest can check out on the day the next checks in.
- **Rooms are assigned for you:** guests book a room *type*, and the server assigns a free room.
- **Status flow:** `pending → confirmed → checked_in → checked_out`. A booking can be cancelled while it is pending or confirmed.

### Security

- **Row Level Security on every table:** guests read only their own bookings and profile. Only admins can change rooms, room types and booking statuses.
- **No direct booking inserts:** guests can't write booking rows themselves, so they can't set their own price. Bookings are created and cancelled by database functions.
- **Roles:** a column lock lets users edit only their name and phone, so a guest can't promote themselves. Admin is granted only by SQL.
- **Server-only keys (by design):** the service-role key and the Stripe secrets will be used only on the server, and payments will accept only Stripe test keys.

The full rules are in the [design spec](docs/superpowers/specs/2026-12-08-red-dragon-hotel-design.md).

## Testing

```bash
npm test                 # TypeScript unit tests
npx supabase test db     # database tests: schema, RLS policies and booking functions
```

- **Unit tests** cover dates, peso formatting, search input, page access, booking rules and error messages.
- **Database tests** check:
  - Overlapping bookings are rejected, while a same-day turnover is allowed.
  - Signing up creates a profile.
  - Guests see only their own bookings, and admins see all of them.
  - Visitors see only active room types.
  - A guest can't make themselves admin or insert a booking directly.
- **End-to-end:** a Playwright smoke test of the booking flow arrives with the seed data.

## Roadmap

The build follows the [plan](docs/superpowers/plans/2026-12-08-red-dragon-hotel.md), one task at a time, each starting with a failing test.

- [x] 1. Core database tables and the double-booking constraint
- [x] 2. Row Level Security policies
- [x] 3. Sign-up, sign-in and route guards
- [x] 4. Booking functions in the database
- [x] 5. Room catalog and availability search
- [x] 6. Booking flow, my bookings and emails
- [ ] 7. Stripe test payments and webhook
- [ ] 8. Admin: rooms and photo uploads
- [x] 9. Admin: booking workflow
- [ ] 10. Admin: dashboard stats
- [ ] 11. Reviews
- [ ] 12. Seed data, end-to-end test and deployment

## Credits

- **Photographs:** AI-generated placeholders, to be replaced with real photography.
- **Fictional details:** the hotel, its address (Jade Gate Avenue, Old Harbour) and its email (`stay@reddragon.example`) are made up for this project.
- **Fonts:** Cormorant Garamond and Inter, from Google Fonts.
