# Red Dragon Hotel — Getting Started & Learning Path

This guide takes you from an empty folder to a running app, then walks through what to learn, in the same order as the build plan (`docs/superpowers/plans/2026-12-08-red-dragon-hotel.md`).

Run every command in **PowerShell** from `E:\Coding Projects\Red Dragon Hotel` unless a step says otherwise.

---

## Part 1 — One-time setup

### 0. Check your tools
Already installed on this machine: Node 24, npm, Git, Docker Desktop and VS Code.

Still needed:
- **Stripe CLI**, for testing payments locally. Install it from https://docs.stripe.com/stripe-cli (Windows: download the `.zip`, unzip it, and add the folder to your PATH). Check it with `stripe --version`.
- The **Supabase CLI** comes from npm in step 4, so there's nothing to install separately.

Accounts. All are free, and you only need them when you reach that part:
| Service | When | Why |
|---|---|---|
| GitHub | Step 2 | Back up your code and show it in your portfolio |
| Stripe (test mode) | Task 7 | Dummy card payments |
| Resend | Task 6 | Booking confirmation emails |
| Supabase cloud | Deploying | Locally, Supabase runs in Docker with no account |

### 1. Move PRODUCT.md out of the way
`create-next-app` refuses to run in a folder that holds files it doesn't recognise, so park PRODUCT.md in `docs` for a moment:
```powershell
Move-Item PRODUCT.md docs\PRODUCT.md
```

### 2. Start Git
```powershell
git init
git branch -M main
```
**Learn:** Git saves snapshots ("commits") of your project, so you can undo mistakes and show your progress. You'll commit at the end of every task.

### 3. Create the Next.js app in this folder
```powershell
npx create-next-app@latest . --ts --tailwind --app --src-dir --eslint --import-alias "@/*"
```
Answer "No" to Turbopack if you're unsure, and yes to everything else. Then put PRODUCT.md back:
```powershell
Move-Item docs\PRODUCT.md PRODUCT.md
```
Check it runs:
```powershell
npm run dev
```
Open http://localhost:3000, then press `Ctrl+C` to stop.

**Learn:** `src/app/page.tsx` is the home page, and every folder under `src/app` becomes a URL. Read "Project structure" in the Next.js docs.

### 4. Add Supabase and the libraries
```powershell
npm i @supabase/supabase-js @supabase/ssr zod stripe resend
npm i -D supabase vitest @playwright/test
npx supabase init
```
Start the local Supabase stack. Docker Desktop must be open first, and the first run downloads images for a few minutes:
```powershell
npx supabase start
```
It prints an **API URL**, an **anon key** and a **service_role key**. Keep that window's output handy.

Useful local addresses:
- **Supabase Studio** (browse your database): http://127.0.0.1:54323
- **Mailpit** (sign-up emails land here): http://127.0.0.1:54324

### 5. Environment variables
Create `.env.local` in the project root. It is secret, never commit it; `create-next-app`'s `.gitignore` already ignores `.env*`.
```
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key from supabase start>
SUPABASE_SERVICE_ROLE_KEY=<service_role key from supabase start>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
STRIPE_SECRET_KEY=sk_test_...        # added in Task 7
STRIPE_WEBHOOK_SECRET=whsec_...      # added in Task 7
RESEND_API_KEY=re_...                # added in Task 6
EMAIL_FROM=onboarding@resend.dev
```
Also make a copy called `.env.example` **with the values removed**. That one is committed, so others know which variables exist.

**Learn:** only variables starting with `NEXT_PUBLIC_` reach the browser. The service-role key bypasses every security rule, so it must stay on the server.

### 6. First commit and push
```powershell
git add -A
git commit -m "chore: scaffold Next.js + Supabase"
```
Create an empty repository on GitHub named `red-dragon-hotel`, then:
```powershell
git remote add origin https://github.com/<your-username>/red-dragon-hotel.git
git push -u origin main
```

### Daily routine
1. Open Docker Desktop.
2. `npx supabase start`
3. `npm run dev`
4. Work, test, then `git commit`.
5. `npx supabase stop` when you're done.

---

## Part 2 — Learning path (follows the plan's 12 tasks)

For each task: **read first** (about 30–60 minutes), **build it yourself** with the plan open, then **ask Claude to review** your code before you commit. Typing it yourself is what makes it stick.

| # | Task | What you'll learn | Read first |
|---|---|---|---|
| 1 | Core database tables | SQL tables, primary and foreign keys, `check` constraints, the **exclusion constraint** that blocks double bookings, migrations | Supabase docs: *Local development*, *Database migrations*; PostgreSQL docs: *Constraints* |
| 2 | Row Level Security | How Postgres decides who can read and write each row; why the database, not the UI, is the real guard | Supabase docs: *Row Level Security* |
| 3 | Auth + route guard | Sign-up and login, email confirmation, cookies and sessions, Next.js middleware | Supabase docs: *Server-side Auth for Next.js*; Next.js docs: *Middleware* |
| 4 | Booking functions | Postgres functions (`plpgsql`), transactions, `security definer`, raising errors with codes, race conditions | Supabase docs: *Database Functions* |
| 5 | Room catalog + search | Server Components, fetching data, URL search params, Tailwind layout, date math without timezone bugs | Next.js docs: *Fetching data*, *Pages and layouts* |
| 6 | Booking flow + emails | **Server Actions**, form validation with **zod**, sending email | Next.js docs: *Server Actions and Mutations*; zod README; Resend *Next.js* quickstart |
| 7 | Stripe payments | Checkout Sessions, **webhooks**, signature checks, making webhook handling safe to repeat | Stripe docs: *Checkout quickstart*, *Webhooks*, *Test cards* |
| 8 | Admin rooms + photos | File uploads, Supabase Storage, storage security rules | Supabase docs: *Storage*, *Storage access control* |
| 9 | Booking workflow | State machines (allowed status changes), reusing logic in SQL and TypeScript | Plan Task 9 |
| 10 | Dashboard stats | SQL aggregates (`count`, `sum`, `filter`), date ranges | PostgreSQL docs: *Aggregate functions* |
| 11 | Reviews | Unique constraints, SQL views, protecting guest privacy | Plan Task 11 |
| 12 | Seed + end-to-end test + README | Seed data, Playwright browser tests, writing a portfolio README | Playwright docs: *Writing tests* |

### Testing, a habit to learn from Task 1
Each task starts with a **failing test**, then the code that makes it pass. This is called TDD (test-driven development).
- Database rules: `npx supabase test db`, which runs the pgTAP files in `supabase/tests/`.
- TypeScript logic: `npx vitest run`.
- The whole app in a browser: `npx playwright test`, from Task 12.

### Design reference while you build
Every screen you build has a matching prototype on the design canvas: https://claude.ai/artifact/AwV1m1CGqdTh51V2YcQd4D
- Colours, fonts and the logo lockup: the Brand section of `docs/superpowers/specs/2026-12-08-red-dragon-hotel-design.md`.
- Motion: buttons shrink to `scale(0.97)` when pressed; hovers use `cubic-bezier(.23,1,.32,1)` over 160–240ms; animation is turned off under `prefers-reduced-motion`.

### When you get stuck
1. Read the full error message, and the first line of the stack trace that points to your own file.
2. Check that Docker and `supabase start` are running, and that `.env.local` has the right keys.
3. Ask Claude with the error text, the file, and what you expected to happen.
