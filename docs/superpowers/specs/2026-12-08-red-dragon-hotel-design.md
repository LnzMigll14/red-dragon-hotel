# Red Dragon Hotel — Design

Portfolio-grade hotel reservation and management system. Runs on real services in test mode, so it behaves like a live product without taking real money.

## Users
- **Guest**: signs up and logs in, browses room types, searches availability, books, pays online (Stripe test mode) or chooses pay at hotel, views and cancels bookings, and reviews a stay after check-out.
- **Admin**: manages room types (with photos) and physical rooms, manages bookings through the status workflow, marks pay-at-hotel bookings paid, and sees dashboard stats.

## Stack
- Next.js (App Router, TypeScript, Server Actions), Tailwind CSS.
- Supabase: Postgres, Auth (email + password, email confirmation on), Storage (room photos), Row Level Security on every table.
- Stripe Checkout in **test mode** only.
- Resend for booking emails (test API key). Supabase sends the auth emails; locally they land in the Supabase Mailpit inbox.
- Tests: pgTAP (`supabase test db`) for database rules, Vitest for TypeScript logic, Playwright for one end-to-end smoke test.

## Domain rules
- Currency: PHP, stored as integer centavos (`*_cents`).
- A **room type** (e.g. "Dragon Suite") has a price per night, a capacity, amenities and photos. A **room** is a physical unit (number "101") of one type, with status `available` or `maintenance`.
- Guests book a *room type*. The server assigns a free physical room.
- Nights = check_out − check_in, in calendar days. check_in must be today or later, and check_out must be after check_in. Max stay is 30 nights.
- Total = nights × price_per_night_cents, always computed in the database and never accepted from the client.
- No two non-cancelled bookings may overlap on the same room. Ranges are half-open `[check_in, check_out)`, so a same-day turnover is allowed.
- Booking status: `pending → confirmed → checked_in → checked_out`. `pending` or `confirmed` can go to `cancelled`.
  - Online payment: created `pending`/`unpaid`. Stripe success sets it to `confirmed`/`paid`. If the Stripe session expires (30 min), it becomes `cancelled`.
  - Pay at hotel: created `confirmed`/`unpaid`. The admin marks it `paid`.
- A guest may cancel their own booking while it is `pending` or `confirmed` and check_in is after today. An online booking that was already paid becomes payment_status `refunded`. The refund is simulated: no Stripe refund call.
- Reviews: one per booking, rating 1–5, optional comment, allowed only on the guest's own `checked_out` booking.
- Emails: "Booking confirmed" (both payment paths) and "Booking cancelled".

## Admin dashboard (for a chosen date, default today)
- Occupancy % = rooms with a booking in status confirmed/checked_in covering that night ÷ rooms not in maintenance.
- Arrivals = bookings with check_in = date and status confirmed. Departures = bookings with check_out = date and status checked_in.
- Revenue this month = sum of total_cents of paid bookings whose check_in falls in the date's month.

## Security
- Roles live in `profiles.role` (`guest` | `admin`). Guests cannot change their own role. Admin is granted only by SQL or seed.
- `/admin/**` requires an admin. `/account/**` and `/book/**` require login. The middleware enforces this and RLS backs it up.
- The Stripe webhook verifies its signature and is idempotent. The service-role key is used only on the server (webhook, emails).
- All form input is validated with zod at the server-action boundary.

## Brand (direction A · Imperial — chosen 2026-12-08)
Reference canvas: https://claude.ai/artifact/AwV1m1CGqdTh51V2YcQd4D
- Lockup: dragon mark above "RED DRAGON" in Cormorant Garamond 600, tracked 0.14em, all Ink. Beneath it, "HOTEL" in Inter 600 tracked 0.5em in Dragon Red, between thin red rules. The horizontal nav version puts the mark to the left of the stacked name.
- Colours: Dragon Red `#B3131C` (mark, primary buttons, rules), Ember `#7A0D13` (hover/pressed), Ink `#17120F` (text), Ivory `#FBF8F1` (page background), Stone `#6B625A` (secondary text), Lacquer Gold `#B08D4A` (thin ornament only, never text).
- Type: Cormorant Garamond 500–700 for display headings. Inter 400/500/600 for body and UI. Labels in Inter 600, uppercase, tracked 0.24em.
- Pending assets: a calmer redrawn dragon as a transparent SVG (full colour, reversed and one-colour), and a simplified solid mark for the favicon and app icon. Until they exist, use the current PNG with `mix-blend-mode: multiply` on light backgrounds only.

## Out of scope
Real payments or refunds, multi-hotel, discounts and coupons, i18n, guest-to-admin chat.
