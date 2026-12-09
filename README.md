# Red Dragon Hotel

A hotel reservation and management system: a guest site for finding and booking rooms, and an admin panel for the front desk. Portfolio project; payments run in Stripe test mode only.

Built with Next.js 16 (App Router), Supabase, Tailwind CSS v4 and Motion.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # unit tests (Vitest)
npm run lint
```

First-time setup (Supabase, environment variables): [docs/GETTING-STARTED.md](docs/GETTING-STARTED.md).

## Where things live

```
src/
  app/                  routes; (site)/ is the public site, wrapped in the nav and footer
    globals.css         brand colours, fonts, animations and shared utilities
  components/
    layout/             site nav and footer
    home/               home page sections
    booking/            search form and date range picker
    ui/                 small shared pieces: logo mark, scroll reveal
    motion-provider.tsx makes every animation respect reduced-motion settings
  lib/                  plain TypeScript: dates, money, hotel facts, room data, easing
tests/unit/             Vitest tests
supabase/               database migrations and SQL tests
docs/                   design spec, build plan, setup guide and the HTML prototype
public/                 images and brand files
```

Shared utilities in `globals.css`:

- `site-container`: the 1296px content column, with side padding.
- `eyebrow`: small tracked capitals above a heading.
- `field-label`: the label above a form field's value.

The hotel's address, email and check-in times live in `src/lib/hotel.ts`. Change them there and every page follows.
