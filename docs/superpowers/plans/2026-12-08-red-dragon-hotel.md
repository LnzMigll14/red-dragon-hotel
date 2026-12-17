# Red Dragon Hotel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a hotel reservation system with a guest panel (browse, book, pay, cancel, review) and an admin panel (rooms, bookings workflow, stats), using Supabase and test-mode Stripe and Resend.

**Architecture:** One Next.js App Router app. Business rules that must hold under concurrency or attack live in Postgres: constraints, RLS and `security definer` functions called through `supabase.rpc`. Next.js server actions validate input with zod, then call those functions. Stripe's webhook drives payment state, and email goes out from the server only.

**Tech Stack:** Next.js (App Router, TS), Tailwind, `@supabase/supabase-js` + `@supabase/ssr`, Supabase CLI (local Docker stack), Stripe, Resend, zod, Vitest, pgTAP, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-08-red-dragon-hotel-design.md`

## Global Constraints

- Money is integer PHP centavos in columns named `*_cents`. The Stripe currency is `php`.
- Date ranges are half-open `daterange(check_in, check_out, '[)')`. Dates are `date` columns, and TS handles them as `YYYY-MM-DD` strings (never `new Date(str)` for local display math).
- Every table has RLS enabled. Guest-facing writes go only through `security definer` functions with `set search_path = public`.
- `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` and `RESEND_API_KEY` are used only in files under `src/lib/server/` or route handlers, and none is ever prefixed `NEXT_PUBLIC_`.
- Stripe keys must be test keys (`sk_test_`). `src/lib/server/stripe.ts` throws at import if the key doesn't start with `sk_test_`.
- Booking statuses (exact): `pending, confirmed, checked_in, checked_out, cancelled`. Payment statuses: `unpaid, paid, refunded`. Payment methods: `online, pay_at_hotel`. Roles: `guest, admin`.
- DB function errors are raised as `raise exception '<code>'`, with codes exactly: `invalid_dates`, `too_many_guests`, `no_availability`, `not_allowed`, `invalid_transition`. TS maps them through `src/lib/errors.ts`.
- Requires Docker Desktop running (for `supabase start`) and Node ≥ 20.

## Review Focus

1. **Two guests grab the last room at once.** Exactly one booking succeeds. The other gets "That room type just sold out for those dates", not a 500. → Task 4 test `concurrent_last_room`.
2. **Guest abandons Stripe checkout.** The room is released when the session expires, not held forever. → Task 7 test `expired session cancels booking`.
3. **Guest tampers with requests.** They can't set a price, book as another user, read others' bookings, or make themselves admin. → Task 2 tests `guest cannot update own role` and `guest cannot read others' bookings`, and Task 4 test `total is computed server-side`.
4. **Date edge cases.** check_out ≤ check_in, past dates, and >30 nights are rejected. Nights are computed without timezone drift (a guest in UTC+8 picking 10→12 Dec gets 2 nights). → Task 4 test `rejects bad dates`, Task 5 test `nights is TZ-independent`.
5. **Stripe retries the webhook.** A duplicate `checkout.session.completed` doesn't send a second email or flip status twice. → Task 7 test `duplicate completed event is a no-op`.

---

### Task 1: Scaffold + core schema

**Files:**
- Create: the Next.js app at the repo root (`create-next-app`), `supabase/` (via `supabase init`), `supabase/migrations/20261208000001_schema.sql`, `supabase/tests/schema_test.sql`, `vitest.config.ts`, `.env.example`, `.gitignore` additions
- Test: `supabase/tests/schema_test.sql`

**Interfaces:**
- Produces tables: `profiles(id uuid pk → auth.users on delete cascade, full_name text, phone text, role text check in ('guest','admin') default 'guest')`; `room_types(id uuid pk default gen_random_uuid(), name text not null, slug text unique not null, description text, price_per_night_cents int not null check > 0, capacity int not null check between 1 and 10, amenities text[] default '{}', photos text[] default '{}', is_active bool default true)`; `rooms(id uuid pk, room_type_id uuid → room_types, number text unique not null, status text check in ('available','maintenance') default 'available')`; `bookings(id uuid pk, user_id uuid → profiles, room_id uuid → rooms, check_in date, check_out date, guests int check >= 1, total_cents int not null, status text default 'pending', payment_method text, payment_status text default 'unpaid', stripe_session_id text unique, created_at timestamptz default now())` with check constraints for the enum values and `check (check_out > check_in)`, plus `exclude using gist (room_id with =, daterange(check_in, check_out, '[)') with &&) where (status <> 'cancelled')` named `bookings_no_overlap`; `reviews(id uuid pk, booking_id uuid unique → bookings, user_id uuid → profiles, rating int check between 1 and 5, comment text, created_at timestamptz default now())`.
- Produces trigger `on_auth_user_created` → inserts a `profiles` row with `full_name` from `raw_user_meta_data->>'full_name'`.
- Produces npm scripts: `dev`, `test` (vitest run), `test:db` (supabase test db), `e2e` (playwright test).

- [ ] **Step 1: Scaffold**

Run: `git init`, then `npx create-next-app@latest . --ts --tailwind --app --src-dir --eslint --import-alias "@/*"`, `npx supabase init`, `npm i @supabase/supabase-js @supabase/ssr zod stripe resend`, `npm i -D vitest supabase @playwright/test`. Write `.env.example` with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM`, `NEXT_PUBLIC_SITE_URL`. Make sure `.env.local` is gitignored. In `supabase/config.toml` set `[auth.email] enable_confirmations = true`.

- [ ] **Step 2: Write the failing pgTAP test** `supabase/tests/schema_test.sql`

```sql
begin;
select plan(5);
select has_table('public','bookings','bookings exists');
select col_is_unique('public','room_types','slug','room type slugs are unique');
-- fixture: one type, one room, one user
insert into auth.users(id,email) values ('00000000-0000-0000-0000-000000000001','g@test.dev');
insert into room_types(id,name,slug,price_per_night_cents,capacity) values ('10000000-0000-0000-0000-000000000001','Std','std',250000,2);
insert into rooms(id,room_type_id,number) values ('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','101');
insert into bookings(user_id,room_id,check_in,check_out,guests,total_cents,payment_method)
  values ('00000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','2027-01-10','2027-01-12',1,500000,'online');
select throws_ok($$insert into bookings(user_id,room_id,check_in,check_out,guests,total_cents,payment_method)
  values ('00000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','2027-01-11','2027-01-13',1,1,'online')$$,
  '23P01', null, 'overlapping booking rejected');
select lives_ok($$insert into bookings(user_id,room_id,check_in,check_out,guests,total_cents,payment_method)
  values ('00000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','2027-01-12','2027-01-14',1,1,'online')$$,
  'same-day turnover allowed');
select is((select count(*)::int from profiles where id='00000000-0000-0000-0000-000000000001'),1,'profile auto-created');
select * from finish();
rollback;
```

- [ ] **Step 3: Run it to verify it fails**

Run: `npx supabase start` then `npx supabase test db`
Expected: FAIL (`relation "bookings" does not exist`)

- [ ] **Step 4: Write `20261208000001_schema.sql`**

Include `create extension if not exists btree_gist;` before the tables, then the tables, constraints and trigger from the Interfaces block. The trigger function is `security definer set search_path = public`.

- [ ] **Step 5: Run it to verify it passes**

Run: `npx supabase db reset && npx supabase test db`
Expected: `schema_test.sql .. ok`

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: scaffold Next.js + Supabase with core schema"
```

---

### Task 2: Row Level Security

**Files:**
- Create: `supabase/migrations/20261208000002_rls.sql`, `supabase/tests/rls_test.sql`

**Interfaces:**
- Consumes: Task 1 tables.
- Produces SQL helper `public.is_admin() returns boolean` (stable, security definer: `exists(select 1 from profiles where id = auth.uid() and role = 'admin')`). Later policies and functions use it.
- Policies:
  - `room_types` and `rooms`: anon and authenticated can select (room_types only where `is_active or is_admin()`). Only admins can insert, update or delete.
  - `profiles`: a user selects their own row (admins select all). A user updates their own `full_name, phone` only. Enforce this with `revoke update on profiles from authenticated; grant update (full_name, phone) on profiles to authenticated;` plus the own-row policy.
  - `bookings`: a user selects their own rows and admins select all. There are **no** insert, update or delete policies for guests (writes go through Task 4/9 functions). Admins can update.
  - `reviews`: anyone selects. Insert happens only through the Task 11 function.

- [ ] **Step 1: Write the failing test** `supabase/tests/rls_test.sql`

Impersonate with `set local role authenticated; set local request.jwt.claims = '{"sub":"<uuid>"}';` (reset with `reset role;`). Fixture: guest A, guest B, admin C (role set as postgres before impersonating), and one booking for A and one for B inserted as postgres. Assertions (`plan(5)`):
- `guest cannot update own role`: as A, `update profiles set role='admin' where id=A` → `throws_ok(..., '42501')`.
- `guest cannot read others' bookings`: as A, `select count(*) from bookings` = 1.
- `guest cannot insert booking directly`: as A, insert → throws `42501`.
- `admin sees all bookings`: as C, count = 2.
- `anon sees active room types only`: `set local role anon`; with one active and one inactive type, count = 1.

- [ ] **Step 2: Run to verify it fails** — `npx supabase test db` → FAIL on the role-update and count assertions.

- [ ] **Step 3: Write `20261208000002_rls.sql`** per the Interfaces block (`alter table … enable row level security` on all five tables).

- [ ] **Step 4: Run to verify it passes** — `npx supabase db reset && npx supabase test db` → all ok.

- [ ] **Step 5: Commit** — `git add supabase && git commit -m "feat: RLS policies and is_admin()"`

---

### Task 3: Auth, Supabase clients, route guard

**Files:**
- Create: `src/lib/supabase/server.ts`, `src/lib/supabase/client.ts`, `src/lib/server/supabase-admin.ts`, `src/lib/route-guard.ts`, `src/middleware.ts`, `src/app/(auth)/login/page.tsx`, `src/app/(auth)/signup/page.tsx`, `src/app/(auth)/actions.ts`, `src/app/auth/confirm/route.ts`, `src/lib/auth.ts`
- Test: `tests/unit/route-guard.test.ts`

**Interfaces:**
- Produces: `createClient(): Promise<SupabaseClient>` (server, cookie-based, `@supabase/ssr` pattern) in `src/lib/supabase/server.ts`; browser `createClient()` in `client.ts` (wraps `@supabase/ssr`'s `createBrowserClient`); `supabaseAdmin` (service-role client, `import 'server-only'`) in `src/lib/server/supabase-admin.ts`.
- Produces: `routeGuard(pathname: string, role: 'guest'|'admin'|null): 'allow'|'login'|'forbidden'` — `/admin` prefix needs admin, `/account` and `/book` prefixes need any role, everything else is allowed.
- Produces: `getSessionProfile(): Promise<{ id: string; email: string; role: 'guest'|'admin'; full_name: string|null } | null>` and `requireAdmin()` (throws/redirects) in `src/lib/auth.ts`. Server actions call `requireAdmin()` themselves and don't rely on the middleware alone.
- Server actions `signUp(formData)`, `signIn(formData)`, `signOut()`. Sign-up passes `options.data.full_name` and `emailRedirectTo: ${NEXT_PUBLIC_SITE_URL}/auth/confirm`.

- [ ] **Step 1: Write the failing test** `tests/unit/route-guard.test.ts`

```ts
import { routeGuard } from '@/lib/route-guard';
test.each([
  ['/admin', null, 'login'], ['/admin/rooms', 'guest', 'forbidden'], ['/admin', 'admin', 'allow'],
  ['/account/bookings', null, 'login'], ['/book/dragon-suite', 'guest', 'allow'],
  ['/rooms', null, 'allow'], ['/administrator-bio', null, 'allow'],
] as const)('%s as %s → %s', (p, r, want) => expect(routeGuard(p, r)).toBe(want));
```

- [ ] **Step 2: Run to verify it fails** — `npx vitest run tests/unit/route-guard.test.ts` → FAIL (module not found).

- [ ] **Step 3: Implement** `routeGuard` (match `/admin` exactly or `/admin/`, so `/administrator-bio` passes), the clients, and `middleware.ts`: refresh the session (`@supabase/ssr` middleware pattern), read the role from `profiles`, call `routeGuard`, and redirect `login` → `/login?next=<path>` and `forbidden` → `/`. Build the login and signup pages (zod: email, password min 8, full_name 1–100). The confirm route uses `verifyOtp` with `token_hash`.

- [ ] **Step 4: Run to verify it passes** — `npx vitest run` → PASS. Manually: sign up at `/signup`, open Mailpit at `http://127.0.0.1:54324`, click the link, and confirm you land logged in.

- [ ] **Step 5: Commit** — `git commit -m "feat: auth pages, Supabase clients, route guard"`

---

### Task 4: Booking database functions

**Files:**
- Create: `supabase/migrations/20261208000003_booking_functions.sql`, `supabase/tests/booking_test.sql`, `src/lib/errors.ts`
- Test: `supabase/tests/booking_test.sql`, `tests/unit/errors.test.ts`

**Interfaces:**
- Produces `available_room_types(p_check_in date, p_check_out date, p_guests int) returns setof room_types`: active types with capacity ≥ p_guests and at least one `available` room with no overlapping non-cancelled booking. Executable by anon.
- Produces `create_booking(p_room_type_id uuid, p_check_in date, p_check_out date, p_guests int, p_payment_method text) returns bookings` (security definer, authenticated only). It:
  - raises `invalid_dates` if check_in < current_date, check_out ≤ check_in, or nights > 30;
  - raises `too_many_guests` if guests > capacity;
  - picks a free room with `for update skip locked`. If none, or if the insert hits `exclusion_violation`, it raises `no_availability`;
  - sets `total_cents = (check_out - check_in) * price_per_night_cents`;
  - sets status `confirmed` for `pay_at_hotel` and `pending` for `online`, with `user_id = auth.uid()`.
- Produces `cancel_booking(p_booking_id uuid) returns bookings`: the caller must own the booking (`not_allowed` otherwise). Status must be pending/confirmed and check_in > current_date (`invalid_transition` otherwise). It sets `cancelled` and sets payment_status `refunded` if it was `paid`.
- Produces in TS: `bookingErrorMessage(e: { message: string }): string`, which maps the five codes to guest-facing copy (`no_availability` → "That room type just sold out for those dates. Try other dates.") and maps anything else to "Something went wrong. Please try again."

- [ ] **Step 1: Write the failing pgTAP test** (`plan(7)`): fixture of 1 type (capacity 2, ₱2,500/night) with 1 room, and guests A and B. Dates use `current_date + n`.
  - `rejects bad dates`: three `throws_ok(..., 'P0001', 'invalid_dates')` cases (past check_in, check_out = check_in, 31 nights).
  - `too_many_guests` with guests = 3.
  - `total is computed server-side`: a 2-night booking has `total_cents = 500000`.
  - `concurrent_last_room`: as B, the same dates on the only room → `throws_ok(..., 'no_availability')`.
  - `cancel by non-owner` → `not_allowed`, and A cancelling → status `cancelled`. After that, B booking the same dates succeeds (`lives_ok`).

- [ ] **Step 2: Run to verify it fails** — `npx supabase test db`.

- [ ] **Step 3: Implement the migration**, with `grant execute` to `authenticated` (and to `anon` for `available_room_types` only) and `revoke execute … from public` on the write functions. Then implement `bookingErrorMessage` and a one-case-per-code test in `tests/unit/errors.test.ts`.

- [ ] **Step 4: Run to verify it passes** — `npx supabase db reset && npx supabase test db && npx vitest run`.

- [ ] **Step 5: Commit** — `git commit -m "feat: create/cancel booking and availability functions"`

---

### Task 5: Public catalog and availability search

**Files:**
- Create: `src/lib/dates.ts`, `src/lib/money.ts`, `src/app/page.tsx` (hero + search form), `src/app/rooms/page.tsx`, `src/app/rooms/[slug]/page.tsx`, `src/components/SearchForm.tsx`, `src/components/RoomTypeCard.tsx`
- Test: `tests/unit/dates.test.ts`

**Interfaces:**
- Produces `nights(checkIn: string, checkOut: string): number` (parse `YYYY-MM-DD` with `Date.UTC`), `todayISO(timeZone = 'Asia/Manila'): string`, and `formatPHP(cents: number): string` (`Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP'})`).
- `/rooms?check_in=&check_out=&guests=` calls `rpc('available_room_types', …)` when all three are present and valid. Otherwise it lists all active types. `/rooms/[slug]` shows photos, amenities, price, average rating and the reviews list (reviews are empty until Task 11), with a "Book" link to `/book/[slug]?check_in=…`.

- [ ] **Step 1: Write the failing test**

```ts
import { nights } from '@/lib/dates'; import { formatPHP } from '@/lib/money';
test('nights is TZ-independent', () => { process.env.TZ = 'Asia/Manila'; expect(nights('2026-12-10','2026-12-12')).toBe(2); });
test('nights across month end', () => expect(nights('2027-01-31','2027-02-02')).toBe(2));
test('formatPHP', () => expect(formatPHP(250000)).toBe('₱2,500.00'));
```

- [ ] **Step 2: Run to verify it fails** — `npx vitest run tests/unit/dates.test.ts`.

- [ ] **Step 3: Implement** the helpers and pages. The search form sets `min={todayISO()}` on date inputs. Invalid query params fall back to the full list with an inline notice, not an error page.

- [ ] **Step 4: Run to verify it passes** — `npx vitest run`. Manually: `/rooms?check_in=<today+1>&check_out=<today+3>&guests=2` lists types.

- [ ] **Step 5: Commit** — `git commit -m "feat: public room catalog and availability search"`

---

### Task 6: Booking flow (pay at hotel), my bookings, emails

**Files:**
- Create: `src/app/book/[slug]/page.tsx`, `src/app/book/actions.ts`, `src/app/account/bookings/page.tsx`, `src/app/account/bookings/actions.ts`, `src/lib/server/email.ts`
- Test: `tests/unit/email.test.ts`

**Interfaces:**
- Consumes: `create_booking`, `cancel_booking`, `bookingErrorMessage`, `nights`, `formatPHP`, `getSessionProfile`.
- Produces `sendBookingEmail(kind: 'confirmed'|'cancelled', bookingId: string): Promise<void>` in `src/lib/server/email.ts`. It loads the booking, room type, room number and guest email through `supabaseAdmin` and sends with Resend from `EMAIL_FROM`, with subjects exactly `Your Red Dragon Hotel booking is confirmed` / `Your Red Dragon Hotel booking was cancelled`. The body includes the booking reference (first 8 chars of the id, uppercased), the dates, the room type, the total and the payment status. A Resend failure is logged and does **not** throw (the booking still stands).
- Server action `createBooking(formData)`: zod parses `{room_type_id: uuid, check_in, check_out: /^\d{4}-\d{2}-\d{2}$/, guests: 1..10, payment_method: enum}`, then calls rpc. For `pay_at_hotel` it sends the confirmed email and redirects to `/account/bookings?new=<id>`. For `online` it hands off to Task 7's `startCheckout(bookingId)`. On rpc error it returns `{ error: bookingErrorMessage(e) }`.
- Server action `cancelBooking(bookingId)`: rpc `cancel_booking`, then the cancelled email, then `revalidatePath`.

- [ ] **Step 1: Write the failing test** `tests/unit/email.test.ts`. `vi.mock('resend')` and `vi.mock('@/lib/server/supabase-admin')` return a fixture booking. Assert that `sendBookingEmail('confirmed', id)` calls `emails.send` once with `to: 'g@test.dev'` and the exact subject, that the html contains the uppercase 8-char reference and `₱5,000.00`, and that it resolves (does not reject) when `emails.send` rejects.

- [ ] **Step 2: Run to verify it fails** — `npx vitest run tests/unit/email.test.ts`.

- [ ] **Step 3: Implement** the email module, the book page (summary showing nights × price = total for display, payment method radio, confirm button) and the my-bookings page (upcoming/past tabs, status and payment badges, a Cancel button only when the spec's cancel rule holds, computed with `todayISO()`).

- [ ] **Step 4: Run to verify it passes** — `npx vitest run`. Manually: book pay-at-hotel, see it in My bookings, cancel it, and get both emails in the Resend dashboard (test mode).

- [ ] **Step 5: Commit** — `git commit -m "feat: booking flow, my bookings, confirmation emails"`

---

### Task 7: Stripe online payment

**Files:**
- Create: `src/lib/server/stripe.ts`, `src/lib/server/payments.ts`, `src/app/api/stripe/webhook/route.ts`, `src/app/book/success/page.tsx`
- Modify: `src/app/book/actions.ts` (online branch)
- Create a migration that drops `bookings_no_online_yet`, which blocks online bookings until this task is done
- Test: `tests/unit/payments.test.ts`

**Interfaces:**
- Produces `stripe` client (throws at import unless the key starts with `sk_test_`).
- Produces `startCheckout(bookingId: string): Promise<string>`, which returns the Checkout URL. It creates a session with `mode: 'payment'`, one line item (`currency: 'php'`, `unit_amount: total_cents`, name `<room type> · <n> nights`), `metadata.booking_id`, `client_reference_id: bookingId`, `expires_at: now + 30*60`, `success_url: /book/success?session_id={CHECKOUT_SESSION_ID}`, `cancel_url: /account/bookings`, and `customer_email`. It stores `stripe_session_id` on the booking via `supabaseAdmin`.
- Produces `handleStripeEvent(event: Stripe.Event): Promise<void>` in `payments.ts`:
  - `checkout.session.completed`: `update bookings set status='confirmed', payment_status='paid' where id=$1 and payment_status='unpaid' returning id`. Send the confirmed email **only if a row was returned**.
  - `checkout.session.expired`: `update … set status='cancelled' where id=$1 and status='pending'`.
  - Other types are ignored.
- The route handler reads the raw body (`await req.text()`), verifies it with `stripe.webhooks.constructEvent(body, sig, STRIPE_WEBHOOK_SECRET)` (400 on failure), calls `handleStripeEvent` and returns 200.
- The success page shows "Payment received. Confirmation is on its way." It does not mark anything paid itself; the webhook is the source of truth.

- [ ] **Step 1: Write the failing test** `tests/unit/payments.test.ts`. Mock `supabaseAdmin` with an in-memory booking `{status:'pending', payment_status:'unpaid'}` whose `update…eq…select` honours the guard columns, and mock `sendBookingEmail`.
  - `completed confirms and emails once`: status is confirmed/paid, and the email was called once with `('confirmed', id)`.
  - `duplicate completed event is a no-op`: handling the same event again still leaves the email called once.
  - `expired session cancels booking`: a pending booking becomes cancelled.
  - `expired after paid is ignored`: the paid booking stays confirmed.

- [ ] **Step 2: Run to verify it fails** — `npx vitest run tests/unit/payments.test.ts`.

- [ ] **Step 3: Implement** the code, and wire the online branch of `createBooking` to `redirect(await startCheckout(id))`.

- [ ] **Step 4: Run to verify it passes** — `npx vitest run`. Manually: `stripe listen --forward-to localhost:3000/api/stripe/webhook`, book online, pay with `4242 4242 4242 4242`, and see the booking go confirmed/paid with one email.

- [ ] **Step 5: Commit** — `git commit -m "feat: Stripe test-mode checkout and webhook"`

---

### Task 8: Admin rooms, room types, photo upload

**Files:**
- Create: `supabase/migrations/20261208000004_storage.sql`, `supabase/tests/storage_test.sql`, `src/app/admin/layout.tsx` (sidebar nav, calls `requireAdmin()`), `src/app/admin/rooms/page.tsx`, `src/app/admin/rooms/[id]/page.tsx`, `src/app/admin/rooms/actions.ts`, `src/components/admin/PhotoUploader.tsx`

**Interfaces:**
- Produces storage bucket `room-photos` (public read). `storage.objects` policies: insert, update and delete only when `bucket_id='room-photos' and public.is_admin()`.
- `room_types.photos` holds storage object paths (`<room_type_id>/<uuid>.<ext>`). Display uses `getPublicUrl`.
- Server actions (each starts with `requireAdmin()`, zod-validated): `upsertRoomType(formData)` (slug `^[a-z0-9-]+$`, price entered in pesos → ×100 to cents), `setRoomTypeActive(id, active)`, `upsertRoom(formData)`, `setRoomStatus(id, status)`, `addPhoto(roomTypeId, path)` (appends to `photos`), `removePhoto(roomTypeId, path)` (removes from `photos` and deletes the storage object). Room types are deactivated, not deleted. Room delete is allowed only when the room has no bookings (otherwise it shows an error).
- `PhotoUploader` (client) uploads straight to storage with the browser client (RLS enforces admin), accepts `image/jpeg,image/png,image/webp` ≤ 5 MB, then calls the server action `addPhoto(roomTypeId, path)`.

- [ ] **Step 1: Write the failing pgTAP test** (`plan(2)`): as a guest, inserting into `storage.objects` with bucket `room-photos` → throws `42501`. As an admin, `lives_ok`.
- [ ] **Step 2: Run to verify it fails** — `npx supabase test db`.
- [ ] **Step 3: Implement** the migration and admin pages.
- [ ] **Step 4: Run to verify it passes** — `npx supabase db reset && npx supabase test db`. Manually: as an admin, create a type, upload 2 photos, and see them on `/rooms/[slug]`. Upload a 6 MB file and get a rejection message.
- [ ] **Step 5: Commit** — `git commit -m "feat: admin room management and photo upload"`

---

### Task 9: Admin bookings and check-in/out workflow

**Files:**
- Create: `supabase/migrations/20261208000005_admin_functions.sql`, `supabase/tests/admin_test.sql`, `src/lib/booking-status.ts`, `src/app/admin/bookings/page.tsx`, `src/app/admin/bookings/actions.ts`
- Test: `supabase/tests/admin_test.sql`, `tests/unit/booking-status.test.ts`

**Interfaces:**
- Produces SQL `admin_set_booking_status(p_booking_id uuid, p_status text) returns bookings` (security definer; `not_allowed` unless `is_admin()`). The allowed transitions are exactly: pending→confirmed, pending→cancelled, confirmed→checked_in, confirmed→cancelled, checked_in→checked_out. Anything else raises `invalid_transition`. Moving to `checked_out` requires `payment_status='paid'` (`invalid_transition` otherwise). Cancelling a paid booking sets `refunded`.
- Produces SQL `admin_mark_paid(p_booking_id uuid) returns bookings`: admin only, `unpaid`→`paid`, status must not be `cancelled`.
- Produces TS `NEXT_STATUSES: Record<BookingStatus, BookingStatus[]>`, mirroring the SQL map, used only to decide which buttons to render (the SQL map is the authority). Also exported: the `BookingStatus` type.
- The admin bookings page filters by status, by date range (check_in) and by guest email/reference search. It is paginated at 25 per page. Its actions call the rpc and send the cancelled email when a booking gets cancelled.

- [ ] **Step 1: Write the failing tests.** pgTAP (`plan(5)`): a guest calling it → `not_allowed`; admin pending→confirmed ok; confirmed→checked_out → `invalid_transition`; checked_in→checked_out while unpaid → `invalid_transition`; mark paid then check out → ok. Vitest: `NEXT_STATUSES.checked_out` and `.cancelled` are `[]`, and `NEXT_STATUSES.confirmed` equals `['checked_in','cancelled']`.
- [ ] **Step 2: Run to verify they fail** — `npx supabase test db && npx vitest run`.
- [ ] **Step 3: Implement** the migration, map and page.
- [ ] **Step 4: Run to verify they pass** — `npx supabase db reset && npx supabase test db && npx vitest run`.
- [ ] **Step 5: Commit** — `git commit -m "feat: admin bookings workflow"`

---

### Task 10: Admin dashboard stats

**Files:**
- Create: `supabase/migrations/20261208000006_stats.sql`, `supabase/tests/stats_test.sql`, `src/app/admin/page.tsx`

**Interfaces:**
- Produces SQL `admin_stats(p_date date default current_date) returns table(occupancy_pct numeric, occupied int, total_rooms int, arrivals int, departures int, revenue_month_cents bigint)` (admin only, `not_allowed` otherwise). It uses the spec's definitions exactly, with `occupancy_pct` rounded to 1 decimal and 0 when total_rooms = 0.
- The page shows 4 stat tiles, a date picker (`?date=`), and today's arrivals and departures lists with Check in / Check out buttons that reuse Task 9's actions.

- [ ] **Step 1: Write the failing pgTAP test** (`plan(5)`). Fixture: 4 rooms, 1 of them in maintenance; on date D one booking is confirmed covering D, one is checked_in covering D and departing D+1, and one is cancelled covering D. Two of them are paid in D's month (₱5,000 and ₱3,000). Assert `total_rooms=3`, `occupied=2`, `occupancy_pct=66.7`, `revenue_month_cents=800000`, and that a guest call → `not_allowed`.
- [ ] **Step 2: Run to verify it fails** — `npx supabase test db`.
- [ ] **Step 3: Implement** the function and page.
- [ ] **Step 4: Run to verify it passes** — `npx supabase db reset && npx supabase test db`.
- [ ] **Step 5: Commit** — `git commit -m "feat: admin dashboard stats"`

---

### Task 11: Guest reviews

**Files:**
- Create: `supabase/migrations/20261208000007_reviews.sql`, `supabase/tests/reviews_test.sql`, `src/app/account/bookings/review-actions.ts`, `src/components/ReviewForm.tsx`
- Modify: `src/app/account/bookings/page.tsx` (a "Leave a review" button on checked_out bookings without a review), `src/app/rooms/[slug]/page.tsx` (render reviews and the average)

**Interfaces:**
- Produces SQL `submit_review(p_booking_id uuid, p_rating int, p_comment text) returns reviews`: raises `not_allowed` unless the caller owns the booking and its status is `checked_out`. The `unique(booking_id)` constraint violation maps to `not_allowed`. Comment is trimmed, at most 1000 chars.
- Produces view `room_type_ratings(room_type_id, avg_rating numeric(2,1), review_count int)`, readable by anon.
- Reviews are shown with the reviewer's first name only (via a `security definer` function or a view that exposes `split_part(full_name,' ',1)`, never the email).

- [ ] **Step 1: Write the failing pgTAP test** (`plan(4)`): reviewing a confirmed booking → `not_allowed`; reviewing your own checked_out booking → ok; a second review on the same booking → `not_allowed`; a review on someone else's checked_out booking → `not_allowed`.
- [ ] **Step 2: Run to verify it fails** — `npx supabase test db`.
- [ ] **Step 3: Implement** the migration, form (1–5 star radio group with keyboard support) and display.
- [ ] **Step 4: Run to verify it passes** — `npx supabase db reset && npx supabase test db`.
- [ ] **Step 5: Commit** — `git commit -m "feat: guest reviews"`

---

### Task 12: Seed data, end-to-end smoke test, README

**Files:**
- Create: `supabase/seed.sql`, `playwright.config.ts`, `e2e/booking.spec.ts`, `README.md`

**Interfaces:**
- The seed has 4 room types (Standard ₱2,500 cap 2; Deluxe ₱4,000 cap 3; Family ₱6,000 cap 5; Dragon Suite ₱12,000 cap 4), 3 rooms each (101–103, 201–203, 301–303, 401–403), and two auth users with confirmed emails: `admin@reddragon.test` (role admin) and `guest@reddragon.test`. Their dev-only passwords are documented in README and seed only. It also has ~10 bookings across all statuses around `current_date`, so the dashboard isn't empty.
- The e2e test runs against `npm run dev` on the local Supabase stack, with Playwright `webServer` config.

- [ ] **Step 1: Write the failing e2e test** `e2e/booking.spec.ts`: log in as the seeded guest → search tomorrow to +2 for 2 guests → book Deluxe with pay at hotel → expect `/account/bookings` to show `Confirmed` and `₱8,000.00` → log out, log in as admin → `/admin/bookings`, find the booking, click Check in → expect `Checked in`. A second test: a guest visiting `/admin` is redirected to `/`.
- [ ] **Step 2: Run to verify it fails** — `npx playwright test` (no seed users yet).
- [ ] **Step 3: Write** the seed and README (setup: Docker, `npx supabase start`, copy `.env.example`, Stripe CLI listen, `npm run dev`; the test card; where emails land; architecture paragraph and screenshots section for the portfolio).
- [ ] **Step 4: Run everything** — `npx supabase db reset && npx supabase test db && npx vitest run && npx playwright test` → all pass.
- [ ] **Step 5: Commit** — `git commit -m "chore: seed data, e2e smoke test, README"`
