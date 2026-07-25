import { Suspense } from 'react'
import { getLocale } from 'next-intl/server'
import CalendarClient, {
	type CalendarCell,
	type CalendarDay,
	type CalendarRoom,
} from '@/components/CalendarClient'
import { addDays, isoToUtcDate, todayIso } from '@/lib/dates'
import { getSandboxState } from '@/lib/sandbox'

/**
 * Calendar route, ported from pages/calendar.vue.
 *
 * The server does the derivation — the 14-day window and the occupancy map —
 * and hands the client plain arrays. CalendarClient calls useSearchParams(),
 * which requires a <Suspense> boundary in the App Router; without it the build
 * fails with a "missing suspense boundary" error rather than a runtime warning.
 */

const WINDOW_DAYS = 14

function intlLocale(locale: string): string {
	if (locale === 'ky') return 'ky-KG'
	if (locale === 'en') return 'en-US'
	return 'ru-RU'
}

export default async function CalendarPage() {
	const locale = await getLocale()
	const state = await getSandboxState()

	const today = todayIso()

	// The day is already resolved in the property's timezone, so the formatter
	// must not shift it again: isoToUtcDate pins it to UTC midnight and
	// timeZone: 'UTC' keeps it there. Without this pairing the weekday label and
	// the day number disagree whenever the server clock sits in another zone.
	const weekdayFmt = new Intl.DateTimeFormat(intlLocale(locale), {
		weekday: 'short',
		timeZone: 'UTC',
	})

	const days: CalendarDay[] = Array.from({ length: WINDOW_DAYS }, (_, offset) => {
		const iso = addDays(today, offset)
		return {
			iso,
			label: iso.slice(8, 10),
			weekday: weekdayFmt.format(isoToUtcDate(iso)),
			isToday: iso === today,
		}
	})

	// Room stores only roomTypeId, so the type name is joined here rather than
	// inside the client component — the client should receive display-ready data.
	const typeById = new Map(state.roomTypes.map((type) => [type.id, type]))

	const rooms: CalendarRoom[] = state.rooms.map((room) => ({
		id: room.id,
		label: room.label,
		roomTypeName: typeById.get(room.roomTypeId)?.name ?? '',
	}))

	const cells: CalendarCell[] = []
	for (const booking of state.bookings) {
		if (booking.status === 'CANCELLED') continue
		for (const day of days) {
			// checkOut is exclusive: the departure day is free for the next guest.
			if (day.iso >= booking.checkIn && day.iso < booking.checkOut) {
				cells.push({
					roomId: booking.room.id,
					iso: day.iso,
					status: booking.status,
					guestName: booking.guest.name,
				})
			}
		}
	}

	return (
		<Suspense fallback={null}>
			<CalendarClient days={days} rooms={rooms} cells={cells} />
		</Suspense>
	)
}
