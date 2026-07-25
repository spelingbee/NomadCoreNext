# Nuxt 4 -> Next.js 16 (App Router): migration notes

Source: `nomadcore/apps/web` (Nuxt 4, Vue 3, `<script setup>`, ~1,250 LOC).
Target: this repository (Next.js 16 App Router, React 19, next-intl).

These are the decisions that actually cost time. Anything that mapped one to
one (`ref` -> `useState`, `v-for` -> `.map()`, `computed` -> a plain expression)
is not listed.

---

## 1. Layouts: `definePageMeta({ layout: false })` -> route groups

| Nuxt | Next |
| --- | --- |
| `layouts/default.vue` applied implicitly | `app/[locale]/(app)/layout.tsx` |
| `definePageMeta({ layout: false })` on `pages/login.vue` | `app/[locale]/login/page.tsx`, placed **outside** the group |

Nuxt lets a page opt out of a layout. Next has no opt-out: a layout applies to
everything below it in the tree, full stop. The shape has to be inverted — the
shell lives in a route group `(app)` and the login screen simply is not inside
it. Parentheses keep the folder out of the URL, so `/login` stays `/login`.

## 2. Scoped CSS has no React equivalent

Every Vue SFC used `<style scoped>`. Six files each defined `.page`, `.head`,
`.row`, `.error`, `.hint`. Flattening them into `app/globals.css` unchanged
would have produced six colliding definitions of `.page`.

Decision: flatten and hand-namespace — `.today-*`, `.cal-*`, `.guests-*`,
`.rooms-*`, `.settings-*`, `.login-*`. Design tokens from `app.vue` moved to
`:root` verbatim.

Also gone: Nuxt's automatic `.router-link-exact-active` on `<NuxtLink>`. Active
tab state is now computed explicitly in `AppShell` from `usePathname()` and
applied as `.tab.active`.

## 3. Where state lives: `export let` does not survive a cold start

The first pass at the fixtures held mutable module-level arrays. That works in
dev, where one process serves every request, and breaks in production, where a
new booking disappears on the next request that hits a different instance.

Replacement: `lib/sandbox.ts`, a per-visitor sandbox in the `nomadcore_sandbox`
cookie. Each visitor gets an isolated copy of the seed data that persists across
requests with no database. Two consequences worth knowing:

- Cookies cap at roughly 4 KB, so `saveSandboxState` trims to the last 10
  bookings once the serialised state grows past a conservative limit.
- `cookies()` throws outside a request scope. It is wrapped in `try/catch` so
  route handlers stay callable directly from Vitest, where each test then gets a
  clean seed — which is also what removed the ordering dependency between the
  409 test and the tests before it.

## 4. When code evaluates: `new Date()` at module scope

```ts
// wrong: evaluated once, when the module is first imported
const todayIso = new Date().toISOString().slice(0, 10)
```

On a long-lived server this freezes "today" at process start, and the dashboard
called *Today* renders empty the day after deploy. Every date is now produced by
a function called per request (`getTodayIso()`, `getSeedBookings()`).

In Nuxt this class of bug was rarer simply because the page re-ran in the
browser on every navigation.

## 5. Who renders `<html>`

Nuxt owned the document; `useHead({ htmlAttrs: { lang } })` set the language.
In Next a layout renders `<html>` literally. The first attempt left the template
root layout in place, so all three locales shipped `lang="en"`. `<html>` now
lives in `app/[locale]/layout.tsx`, where the locale is actually known, and the
root layout was deleted.

## 6. `middleware.ts` -> `proxy.ts`, and merging two middlewares into one

Next 16 prints on every build:

```
⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.
```

The file was renamed and the default export is now `proxy`.

More interesting: Nuxt had **two** independent pieces — `@nuxtjs/i18n` for the
locale and `middleware/auth.global.ts` for the redirect to `/login`. Next runs
one function per request, so they had to be composed by hand: check the session
cookie first, then delegate to next-intl's middleware. Because
`localePrefix: 'as-needed'` means `/calendar` is Russian and `/en/calendar` is
English, the locale prefix has to be stripped before comparing the path to
`/login`, and re-attached when building the redirect target.

`/api` is excluded from the matcher: route handlers must be reachable without a
locale prefix, and the login endpoints have to work while signed out.

## 7. `useCookie()` was isomorphic; nothing in React is

`useSession.ts` read and wrote the JWT with `useCookie()`, the same call working
on server and client. That has no equivalent, so the responsibility split three
ways:

- `lib/session.ts` reads the cookie on the server,
- `proxy.ts` reads it at the edge to guard routes,
- `/api/auth/verify` and `/api/auth/logout` write and clear it.

Side effect, and an improvement: the cookie is now `httpOnly`, so the token is
no longer reachable from client JavaScript. Logout needed a new endpoint,
because `useCookie().value = null` cannot clear an httpOnly cookie.

## 8. Server Components, and what they removed

The dashboard, guests, rooms and settings screens are `async` Server Components.
They read `getSandboxState()` directly instead of fetching their own `/api`
routes — an HTTP round trip back into the same server would need an absolute URL
and buy nothing. The route handlers exist for the client islands that genuinely
need them.

What disappeared as a result: loading flags, `onMounted` fetches, and the
"empty flash" the Vue pages had before data arrived.

What replaced manual refetching: after a mutation a client island calls
`router.refresh()`, which re-runs the Server Component and streams new markup in
without a navigation.

Guests and rooms are read-only, so they ship no JavaScript at all beyond the
shared shell. There is no Vue equivalent to that.

## 9. The Server -> Client props boundary

Props crossing into a Client Component are serialised, so functions cannot be
passed. `t` from next-intl stays on the server: `BookingCard` receives
`statusLabel` and already-translated action labels as plain strings rather than
translating internally. Same reasoning for the calendar — the 14-day window and
the occupancy map are computed on the server and handed over as arrays.

`useSearchParams()` (the replacement for `route.query`) forces its component
under a `<Suspense>` boundary. Without one the **build** fails, not the runtime.

## 10. What surprised me

| Expected | Reality |
| --- | --- |
| React would be the hard part | JSX and hooks took hours. The server model took the time. |
| "Port the layout" is mechanical | Scoped CSS and layout opt-out have no direct equivalent and needed design decisions. |
| Mutable module state is fine for a demo | It is the single most dangerous Nuxt habit to carry over. |
| One middleware is one middleware | Two Nuxt concerns collapse into one function with an explicit order. |
| A green `next build` means it works | The first green build compiled the untouched template. |

## 11. `refresh()` + navigation is a race, and it fails silently

Caught by the E2E suite, not by the compiler. After a successful login:

```ts
router.refresh()
router.replace('/')   // never happens
```

These are two independently scheduled transitions. `refresh()` re-renders the
*current* route, the queued `replace()` gets dropped, and the user stays on the
login screen holding a perfectly valid session cookie. No exception, no console
warning, nothing in the build output.

Nuxt had `await navigateTo('/')` — one awaitable, atomic call. There is no
equivalent, so the rule adopted here is: **never pair `refresh()` with a
navigation.** `replace()` alone refetches the destination, because every page in
this app reads `cookies()` and is therefore dynamic. `proxy.ts` is the backstop.

Worth noting how this was diagnosed: the Playwright failure artifact contained
an aria snapshot of the page with **no error paragraph in it**, which ruled out a
failed request and pointed straight at the navigation instead of the fetch.

## 12. E2E must pin the browser locale

The same test run revealed the suite had been testing the wrong language.
Chromium sends `Accept-Language: en-US`, next-intl detected `en`, and `/login`
became `/en/login`. Because the assertions matched on button text, they passed by
coincidence — "Get code" matched `/code/i` and "Sign in" matched `/sign in/i`.

Fixed twice over: `locale: 'ru-RU'` and `timezoneId: 'Asia/Bishkek'` in
`playwright.config.ts`, and structural selectors (`form.login-form`,
`button[type="submit"]`) instead of copy matching.

This is a difference from Nuxt worth internalising: with `localePrefix:
'as-needed'` the URL alone does not determine the language — header negotiation
does, and it will not warn you about it.

## 13. Not ported

- **Dexie offline outbox** (`offline/db.ts`, `plugins/sync.client.ts`) — the
  demo has no real backend, so an outbox would sync against nothing. The sync
  indicator in the top bar therefore only reflects `navigator.onLine`.
- **Guest search** and **room/room-type editing forms** — read-only in the demo.

## 14. Flattening scoped CSS silently decouples markup from styles

Section 2 describes the decision. This is what it cost in practice.

`globals.css` was written first, from the Vue SFCs. The components were written
afterwards and invented class names that the stylesheet never defined —
`.cal-scroll`, `.cal-cell`, `.cal-error`, `.login-page`, `.login-box`,
`.guests-row`, `.settings-link`. Nothing failed: not the type checker, not the
build, not the unit tests. The screens simply rendered unstyled.

With `<style scoped>` this class of mistake barely exists, because the rules and
the markup are in the same file and a typo is visible in one screen of code.

One instance of it did break behaviour rather than looks. The stylesheet says:

```css
.overlay { position: fixed; inset: 0; z-index: 30; display: flex; align-items: flex-end; }
```

That `display: flex` only makes sense if the sheet is a **child** of the overlay,
as it was in the Vue template. The port rendered them as siblings in a fragment,
so a fixed, full-screen `z-index: 30` element sat on top of an unpositioned
sheet: the submit button was visible and enabled, and every click landed on the
backdrop. Playwright reported it as `<div class="overlay"> intercepts pointer
events` after 52 retries — a far better error message than a human would have
produced by clicking around.

With the sheet nested again, the backdrop click handler has to ignore events
bubbling out of the sheet: `if (event.target === event.currentTarget) close()`.
Vue's `@click.self` modifier did that declaratively; React has no equivalent.

## 15. Verification

Run these before trusting any of the above:

```bash
pnpm build
pnpm test:unit
pnpm test:e2e
```
