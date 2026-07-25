# NomadCore — Next.js port

> I ported my own Nuxt 4 production app to Next.js 16 (App Router) to learn
> React properly — not by following a tutorial, but by having to make every
> decision a real migration forces on you.

NomadCore is a booking ledger for guest houses in Kyrgyzstan: bookings,
anti‑overbooking, a 14‑day calendar grid, guests, rooms, phone‑OTP login, and
three languages (ru / ky / en). The original runs on Nuxt 4 + Vue 3 with a
NestJS + PostgreSQL backend. This repository is the same front end rebuilt on
the App Router.

**What this repository is:** a migration exercise with the reasoning written
down — see **[MIGRATION_NOTES.md](./MIGRATION_NOTES.md)**, which is the more
interesting document.

**What it is not:** a product. There is no backend and no database.

---

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind 4 ·
next-intl · Vitest · Playwright

## Running it

```bash
pnpm install
pnpm dev            # http://localhost:3000

pnpm build
pnpm test:unit      # Vitest — route handlers
pnpm test:e2e       # Playwright — login + create booking
```

Sign in with any phone number; the demo OTP endpoint returns the code and the
UI shows it (`1234`).

## How the demo stores data

There is no database. Seed fixtures are copied into a per‑visitor sandbox held
in a cookie (`lib/sandbox.ts`), so bookings you create persist across requests
and nobody else sees them. Mutable module‑level state would have been simpler
and would have silently lost every write on a serverless cold start — the
reasoning is in §3 of the migration notes.

Cookies cap at about 4 KB, so the sandbox trims to the last 10 bookings.

## Structure

```
app/[locale]/(app)/     dashboard, calendar, guests, rooms, settings
app/[locale]/login/     outside the (app) group → no shell chrome
app/api/                12 endpoints across 10 route handlers
components/             client islands (AppShell, BookingCard, CalendarClient, ...)
lib/                    types, fixtures, cookie sandbox, session, locale paths
proxy.ts                locale negotiation + auth guard, composed by hand
messages/               ru, ky, en
```

Most screens are Server Components. Only the parts that need browser state —
the shell, the booking sheet, the forms — are client components. The guests and
rooms screens ship no JavaScript beyond the shared shell.

## Open questions

Things deliberately left undone, rather than quietly dropped:

- **Offline outbox not ported.** The Nuxt app queues mutations in Dexie
  (IndexedDB) and replays them when the connection returns. With no backend
  there is nothing to replay against, so the top‑bar indicator currently
  reflects `navigator.onLine` only. Porting it properly needs a service worker
  and a real API.
- **Guest search and room editing are read‑only** in this demo.
- **Auth is a stub.** The token is a fixed string; it is stored httpOnly and
  checked for presence, not verified.
- **Tailwind 4 is barely used.** The original styling is hand‑written CSS with
  design tokens, and rewriting it as utility classes would have obscured what
  the port was actually about. Only the base layer comes from Tailwind.
- **React 19 features not yet used:** Server Actions would replace several of
  the `fetch` + `router.refresh()` pairs, and `use()` would simplify a couple of
  the client islands. Both are on the list for a follow‑up pass.

## Original project

NomadCore (Nuxt 4 + NestJS + PostgreSQL) — my own project, built for guest
houses around Issyk‑Kul.
