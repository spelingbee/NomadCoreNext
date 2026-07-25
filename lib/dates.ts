/**
 * Calendar-day helpers.
 *
 * Every date in this app is a *calendar day*, never an instant: a booking is
 * "25 July to 27 July", not "25 July 00:00 UTC". The original code derived days
 * with `new Date().toISOString().slice(0, 10)`, which is UTC, and formatted
 * weekday names with the runtime's local zone. Both are wrong for a property in
 * Bishkek (UTC+6):
 *
 *   - Between 18:00 and midnight local time, UTC is still on the previous day,
 *     so the "Today" dashboard showed yesterday for six hours every evening.
 *   - The calendar mixed the two: the day number came from UTC while the
 *     weekday label came from local time, so "Tue" could sit above the 27th
 *     when the 27th is a Monday.
 *
 * Anchoring on the property's own timezone fixes both and keeps the result
 * identical no matter where the server runs — a VPS in Europe and a laptop in
 * Bishkek now render the same grid.
 */

/**
 * The demo property is in Cholpon-Ata. The original Prisma schema carries this
 * per property (`Property.timezone @default("Asia/Bishkek")`); the sandbox has
 * no database, so the default lives here.
 */
export const PROPERTY_TIME_ZONE = 'Asia/Bishkek'

/** Current calendar day in the property's timezone, as YYYY-MM-DD. */
export function todayIso(timeZone: string = PROPERTY_TIME_ZONE): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const part = (type: string): string => parts.find((p) => p.type === type)?.value ?? '01'

  return `${part('year')}-${part('month')}-${part('day')}`
}

/**
 * Shifts a YYYY-MM-DD string by whole days.
 *
 * The arithmetic runs in UTC on purpose: the input has no time component, so
 * UTC has no DST transition to fall into and the output is a pure day shift.
 */
export function addDays(iso: string, days: number): string {
  return new Date(isoToUtcDate(iso).getTime() + days * 86_400_000).toISOString().slice(0, 10)
}

/** Convenience wrapper: today shifted by `days` in the property's timezone. */
export function isoDaysFromToday(days: number, timeZone: string = PROPERTY_TIME_ZONE): string {
  return addDays(todayIso(timeZone), days)
}

/**
 * Turns YYYY-MM-DD into a Date pinned to UTC midnight.
 *
 * Only for formatting. Always pass `timeZone: 'UTC'` to Intl alongside it,
 * otherwise the formatter re-applies a local offset and reintroduces exactly
 * the off-by-one this module exists to prevent.
 */
export function isoToUtcDate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}
