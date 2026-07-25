import Link from 'next/link'
import { getLocale, getTranslations } from 'next-intl/server'
import BookingCard from '@/components/BookingCard'
import NewBookingFab from '@/components/NewBookingFab'
import { isoDaysFromToday, isoToUtcDate, todayIso } from '@/lib/dates'
import { getSandboxState } from '@/lib/sandbox'
import { localeHref } from '@/lib/locale-path'
import type { Booking } from '@/lib/types'

/**
 * "Today" dashboard, ported from pages/index.vue.
 *
 * In Nuxt this was a client-capable page with a top-level `await load()` and
 * three `computed()` values. Here it is an async Server Component: the data is
 * read on the server, the derived lists are plain synchronous expressions, and
 * only the action buttons ship as client JavaScript.
 *
 * It reads the sandbox directly instead of calling its own /api routes. Doing
 * an HTTP round trip back into the same server would need an absolute URL and
 * would add a hop for nothing; the route handlers exist for the client
 * components that genuinely need them.
 */

function fmtDay(iso: string): string {
	return `${iso.slice(8, 10)}.${iso.slice(5, 7)}`
}

function intlLocale(locale: string): string {
	if (locale === 'ky') return 'ky-KG'
	if (locale === 'en') return 'en-US'
	return 'ru-RU'
}

export default async function TodayPage() {
	const t = await getTranslations()
	const locale = await getLocale()
	const state = await getSandboxState()

	// Computed per request, never at module scope: the dashboard is called
	// "Today" and a value captured at build time would silently go stale.
	const today = todayIso()
	const tomorrow = isoDaysFromToday(1)

	// Formatted from the day that was just resolved, pinned to UTC, so the
	// heading always names the same day the lists below are filtered by.
	const todayWords = isoToUtcDate(today).toLocaleDateString(intlLocale(locale), {
		weekday: 'long',
		day: 'numeric',
		month: 'long',
		timeZone: 'UTC',
	})

	const window: Booking[] = state.bookings.filter(
		(b) => b.checkIn <= tomorrow && b.checkOut >= today,
	)

	const requests = window.filter((b) => b.status === 'HOLD')
	const arrivals = window.filter((b) => b.checkIn === today && b.status === 'CONFIRMED')
	const departures = window.filter((b) => b.checkOut === today && b.status === 'CHECKED_IN')

	const totalRooms = state.rooms.length
	const freeRooms = state.rooms.filter(
		(room) =>
			!state.bookings.some(
				(b) =>
					b.room.id === room.id &&
					b.status !== 'CANCELLED' &&
					b.checkIn <= today &&
					b.checkOut > today,
			),
	).length

	function roomLine(b: Booking): string {
		return b.room.roomType ? `${b.room.label} · ${b.room.roomType.name}` : b.room.label
	}

	return (
		<div className="today-page">
			<header className="today-head">
				<h1>{t('today.title')}</h1>
				<p className="muted today-date">{todayWords}</p>
			</header>

			<div className="today-stats">
				<div className="today-stat card">
					<span className="display">{arrivals.length}</span>
					<span className="muted">{t('today.arrivals')}</span>
				</div>
				<div className="today-stat card">
					<span className="display">{departures.length}</span>
					<span className="muted">{t('today.departures')}</span>
				</div>
				<div className={`today-stat card${requests.length > 0 ? ' hot' : ''}`}>
					<span className="display">{requests.length}</span>
					<span className="muted">{t('today.requests')}</span>
				</div>
			</div>

			{totalRooms > 0 ? (
				<p className="today-free muted">
					{t('today.free', { free: freeRooms, total: totalRooms })}
				</p>
			) : null}

			{/* `requests.length > 0 ? ... : null` rather than `requests.length && ...`:
			    an empty array would render a literal 0 in JSX. */}
			{requests.length > 0 ? (
				<section>
					<h2>{t('today.requests')}</h2>
					{requests.map((b) => (
						<BookingCard
							key={b.id}
							id={b.id}
							guestName={b.guest.name}
							guestPhone={b.guest.phone}
							status={b.status}
							statusLabel={t('booking.status.HOLD')}
							meta={`${roomLine(b)} · ${fmtDay(b.checkIn)} → ${fmtDay(b.checkOut)} · ${b.priceTotal} сом`}
							highlight
							actions={[
								{ next: 'CONFIRMED', label: t('booking.confirm'), variant: 'primary' },
								{ next: 'CANCELLED', label: t('booking.reject'), variant: 'danger' },
							]}
						/>
					))}
				</section>
			) : null}

			<section>
				<h2>{t('today.arrivals')}</h2>
				{arrivals.length === 0 ? (
					<div className="empty">
						<p>
							{t('today.emptyArrivals')}. {t('today.emptyHint')}
						</p>
						<Link href={localeHref(locale, '/calendar')}>
							<button type="button">{t('today.toCalendar')}</button>
						</Link>
					</div>
				) : (
					arrivals.map((b) => (
						<BookingCard
							key={b.id}
							id={b.id}
							guestName={b.guest.name}
							guestPhone={b.guest.phone}
							status={b.status}
							statusLabel={t('booking.status.CONFIRMED')}
							meta={`${roomLine(b)} · → ${fmtDay(b.checkOut)} · ${b.priceTotal} сом`}
							actions={[{ next: 'CHECKED_IN', label: t('today.checkIn'), variant: 'primary' }]}
						/>
					))
				)}
			</section>

			<section>
				<h2>{t('today.departures')}</h2>
				{departures.length === 0 ? (
					<p className="muted">{t('today.emptyDepartures')}</p>
				) : (
					departures.map((b) => (
						<BookingCard
							key={b.id}
							id={b.id}
							guestName={b.guest.name}
							guestPhone={b.guest.phone}
							status={b.status}
							statusLabel={t('booking.status.CHECKED_IN')}
							meta={roomLine(b)}
							actions={[{ next: 'CHECKED_OUT', label: t('today.checkOut'), variant: 'primary' }]}
						/>
					))
				)}
			</section>

			<NewBookingFab href={localeHref(locale, '/calendar?new=1')} label={t('today.addBooking')} />
		</div>
	)
}
