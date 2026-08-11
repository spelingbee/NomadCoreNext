# NomadCore — Next.js port

[![CI](https://github.com/spelingbee/NomadCoreNext/actions/workflows/ci.yml/badge.svg)](https://github.com/spelingbee/NomadCoreNext/actions/workflows/ci.yml)

A booking ledger for guest houses in Kyrgyzstan — 14-day availability grid,
bookings, guests, rooms, phone-OTP login, ru/ky/en — ported from a production
Nuxt 4 app to the Next.js 16 App Router.

<!-- Deploy step: replace LIVE_DEMO_URL below with the URL printed by `vercel --prod`. -->
**Live demo: LIVE_DEMO_URL**

![14-day calendar grid](docs/screenshots/calendar.png)

![New booking drawer](docs/screenshots/booking-drawer.png)

## Bugs found by tests

Three real bugs, all of which shipped a clean `next build`, clean TypeScript and
green unit tests. Every one of them was caught by running the app — two by
Playwright, one by chasing down a Playwright failure. Full write-ups in
[MIGRATION_NOTES.md](./MIGRATION_NOTES.md).

### 1. `router.refresh()` + `router.replace()` — the navigation silently never happened

- **Symptom.** A correct OTP left the user sitting on the login screen, holding
  a valid session cookie. No exception, no console warning, nothing in the build
  output.
- **Caught by.** The Playwright login spec:
  `expect(page).not.toHaveURL(/\/login/)` failed. The failure artifact's aria
  snapshot contained *no* error paragraph, which ruled out a failed request and
  pointed at the navigation rather than the fetch.
- **Root cause.** `router.refresh()` and `router.replace('/')` are two
  independently scheduled transitions. `refresh()` re-renders the *current*
  route and the queued `replace()` is dropped. Nuxt's `await navigateTo('/')`
  was one atomic, awaitable call; React Router has no equivalent.
- **Fix.** Never pair `refresh()` with a navigation. `replace()` alone refetches
  the destination, because every page here reads `cookies()` and is therefore
  dynamic; `proxy.ts` is the backstop.
→ [§11 of the migration notes](./MIGRATION_NOTES.md#11-refresh--navigation-is-a-race-and-it-fails-silently)

### 2. A full-screen overlay swallowed every click in the booking drawer

- **Symptom.** In the new-booking drawer the submit button was visible and
  enabled, and clicking it did nothing at all.
- **Caught by.** Playwright, after 52 actionability retries:
  `<div class="overlay"> intercepts pointer events` — a far more precise error
  than clicking around would have produced.
- **Root cause.** `globals.css`, flattened out of Vue's scoped CSS, styles
  `.overlay` as `position: fixed; inset: 0; z-index: 30; display: flex`. That
  `display: flex` only makes sense if the sheet is a *child* of the overlay, as
  it was in the Vue template. The port rendered the two as siblings in a
  fragment, so a fixed full-screen `z-index: 30` backdrop sat on top of an
  unpositioned sheet and every click landed on the backdrop.
- **Fix.** Nest the sheet back inside the overlay, and make the backdrop's close
  handler ignore events bubbling out of it —
  `if (event.target === event.currentTarget) close()`, which is what Vue's
  `@click.self` did declaratively.
→ [§14 of the migration notes](./MIGRATION_NOTES.md#14-flattening-scoped-css-silently-decouples-markup-from-styles)

### 3. The E2E suite was green against the wrong language

- **Symptom.** The suite passed, but it had never once exercised the Russian UI
  it was written for.
- **Caught by.** The same run as bug 1 — diagnosing the login failure showed the
  browser sitting on `/en/login`, not `/login`.
- **Root cause.** Chromium sends `Accept-Language: en-US`, next-intl negotiated
  `en`, and with `localePrefix: 'as-needed'` the URL alone does not determine
  the language. The assertions matched on button copy, and the English strings
  passed by coincidence: "Get code" matched `/code/i` and "Sign in" matched
  `/sign in/i`.
- **Fix.** Pin the environment — `locale: 'ru-RU'` and
  `timezoneId: 'Asia/Bishkek'` in `playwright.config.ts` — and replace copy
  matching with structural selectors (`form.login-form`,
  `button[type="submit"]`), so a copy change cannot break the suite either.
→ [§12 of the migration notes](./MIGRATION_NOTES.md#12-e2e-must-pin-the-browser-locale)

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

CI runs `pnpm build` and `pnpm test:unit` on every push and pull request
(`.github/workflows/ci.yml`).

## Scope

This is the front end of my own Nuxt 4 + NestJS + PostgreSQL app, rebuilt on the
App Router to learn React properly — not from a tutorial, but by having to make
every decision a real migration forces. The reasoning is written down in
**[MIGRATION_NOTES.md](./MIGRATION_NOTES.md)**, which is the more interesting
document.

It runs without a backend and without a database, by design. Seed fixtures are
copied into a per-visitor sandbox held in a cookie (`lib/sandbox.ts`), so
bookings you create persist across requests and nobody else sees them. Mutable
module-level state would have been simpler and would have silently lost every
write on a serverless cold start — §3 of the notes. Cookies cap at about 4 KB,
so the sandbox trims to the last 10 bookings.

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
  there is nothing to replay against, so the top-bar indicator currently
  reflects `navigator.onLine` only. Porting it properly needs a service worker
  and a real API.
- **Guest search and room editing are read-only** in this demo.
- **Auth is a stub.** The token is a fixed string; it is stored httpOnly and
  checked for presence, not verified.
- **Tailwind 4 is barely used.** The original styling is hand-written CSS with
  design tokens, and rewriting it as utility classes would have obscured what
  the port was actually about. Only the base layer comes from Tailwind.
- **React 19 features not yet used:** Server Actions would replace several of
  the `fetch` + `router.refresh()` pairs, and `use()` would simplify a couple of
  the client islands. Both are on the list for a follow-up pass.

## Original project

NomadCore (Nuxt 4 + NestJS + PostgreSQL) — my own project, built for guest
houses around Issyk-Kul.
