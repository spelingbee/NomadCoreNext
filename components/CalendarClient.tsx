'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useTransition } from 'react'
import { useTranslations } from 'next-intl'

export interface CalendarDay {
	iso: string
	label: string
	weekday: string
	isToday: boolean
}

export interface CalendarRoom {
	id: string
	label: string
	roomTypeName: string
}

export interface CalendarCell {
	roomId: string
	iso: string
	status: string
	guestName: string
}

interface Props {
	days: CalendarDay[]
	rooms: CalendarRoom[]
	cells: CalendarCell[]
}

/**
 * Ported from pages/calendar.vue.
 *
 * The grid is static markup, but the sheet needs local state and the create
 * call needs an event handler, so the view is a Client Component. All heavy
 * derivation (the 14-day window, occupancy per cell) happens on the server in
 * page.tsx and arrives here as plain arrays.
 *
 * Two things here were fixed after an E2E failure:
 *
 * 1. The overlay and the sheet were rendered as siblings in a fragment. The
 *    ported CSS declares `.overlay { position: fixed; inset: 0; z-index: 30;
 *    display: flex; align-items: flex-end }`, which only makes sense if the
 *    sheet is its *child* — as it was in the Vue template. As siblings, the
 *    overlay covered the unpositioned sheet and swallowed every click: the
 *    submit button was visible and enabled but unclickable.
 * 2. Class names were invented (.cal-scroll, .cal-cell, .cal-error) instead of
 *    reusing the ones the flattened stylesheet actually defines, so the grid
 *    rendered unstyled. Markup now follows globals.css.
 */
export default function CalendarClient({ days, rooms, cells }: Props) {
	const t = useTranslations()
	const router = useRouter()
	const searchParams = useSearchParams()
	const [isPending, startTransition] = useTransition()

	// ?new=1 opens the sheet, so the FAB on the Today screen can deep-link into
	// it. useSearchParams() is the App Router replacement for Vue Router's
	// route.query, and it is the reason this component needs a <Suspense>
	// boundary in page.tsx.
	const [sheetOpen, setSheetOpen] = useState(searchParams.get('new') === '1')

	const [roomId, setRoomId] = useState(rooms[0]?.id ?? '')
	const [guestName, setGuestName] = useState('')
	const [guestPhone, setGuestPhone] = useState('')
	const [checkIn, setCheckIn] = useState(days[0]?.iso ?? '')
	const [checkOut, setCheckOut] = useState(days[1]?.iso ?? '')
	const [error, setError] = useState('')
	const [busy, setBusy] = useState(false)

	const cellIndex = new Map(cells.map((cell) => [`${cell.roomId}|${cell.iso}`, cell]))

	function close() {
		setSheetOpen(false)
		setError('')
	}

	async function createBooking(event: React.FormEvent) {
		event.preventDefault()
		setError('')
		setBusy(true)
		try {
			const res = await fetch('/api/bookings', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ roomId, guestName, guestPhone, checkIn, checkOut }),
			})

			if (res.status === 409) {
				setError(t('booking.overbooking'))
				return
			}
			if (!res.ok) {
				setError(t('settings.saveError'))
				return
			}

			setGuestName('')
			setGuestPhone('')
			setSheetOpen(false)
			// Nuxt re-ran load() by hand. Here the page is a Server Component, so
			// router.refresh() re-runs it on the server and streams fresh markup
			// in without a full navigation. No navigation call is paired with it.
			startTransition(() => router.refresh())
		} catch {
			setError(t('settings.saveError'))
		} finally {
			setBusy(false)
		}
	}

	return (
		<div className="cal-page">
			<div className="cal-bar">
				<h1>{t('calendar.title')}</h1>
				<button type="button" className="ghost" onClick={() => setSheetOpen(true)}>
					{t('calendar.newBooking')}
				</button>
			</div>

			{rooms.length === 0 ? (
				<div className="empty">
					<p>{t('rooms.emptyRooms')}</p>
				</div>
			) : (
				<>
					<div className="card cal-grid-wrap">
						<table className="cal-grid">
							<thead>
								<tr>
									<th />
									{days.map((day) => (
										<th key={day.iso} className={day.isToday ? 'today' : undefined}>
											<span className="dow">{day.weekday}</span>
											{day.label}
										</th>
									))}
								</tr>
							</thead>
							<tbody>
								{rooms.map((room) => (
									<tr key={room.id}>
										<th className="room" scope="row">
											{room.label}
											{room.roomTypeName ? <span className="muted">{room.roomTypeName}</span> : null}
										</th>
										{days.map((day) => {
											const cell = cellIndex.get(`${room.id}|${day.iso}`)
											// Status classes live on the <td>: that is what the
											// stylesheet targets (td.free, td.st-CONFIRMED, ...).
											const className = [cell ? `st-${cell.status}` : 'free', day.isToday ? 'today' : '']
												.filter(Boolean)
												.join(' ')

											return (
												<td key={day.iso} className={className} title={cell ? cell.guestName : t('calendar.free')}>
													{cell ? cell.guestName : ''}
												</td>
											)
										})}
									</tr>
								))}
							</tbody>
						</table>
					</div>

					<div className="cal-legend">
						<span>
							<i className="sw free" />
							{t('calendar.legendFree')}
						</span>
						<span>
							<i className="sw hold" />
							{t('calendar.legendHold')}
						</span>
						<span>
							<i className="sw confirmed" />
							{t('calendar.legendConfirmed')}
						</span>
						<span>
							<i className="sw checkedin" />
							{t('calendar.legendCheckedIn')}
						</span>
					</div>
				</>
			)}

			{sheetOpen ? (
				// The sheet is a child of the overlay, matching the Vue template and
				// the stylesheet. Clicking the backdrop closes; clicks that bubble up
				// from the sheet itself must not, hence the target check.
				<div
					className="overlay"
					onClick={(event) => {
						if (event.target === event.currentTarget) close()
					}}
				>
					<div className="sheet" role="dialog" aria-modal="true">
						<div className="sheet-head">
							<h2>{t('calendar.newBooking')}</h2>
							<button type="button" className="sheet-close" onClick={close} aria-label={t('booking.cancel')}>
								×
							</button>
						</div>

						<form onSubmit={createBooking}>
							<label className="field">
								<span>{t('booking.room')}</span>
								<select value={roomId} onChange={(e) => setRoomId(e.target.value)} required>
									{rooms.map((room) => (
										<option key={room.id} value={room.id}>
											{room.roomTypeName ? `${room.label} · ${room.roomTypeName}` : room.label}
										</option>
									))}
								</select>
							</label>

							<label className="field">
								<span>{t('booking.guestName')}</span>
								<input value={guestName} onChange={(e) => setGuestName(e.target.value)} required />
							</label>

							<label className="field">
								<span>{t('booking.guestPhone')}</span>
								<input type="tel" inputMode="tel" value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} />
							</label>

							<div className="form-row">
								<label className="field">
									<span>{t('booking.checkIn')}</span>
									<input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} required />
								</label>
								<label className="field">
									<span>{t('booking.checkOut')}</span>
									<input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} required />
								</label>
							</div>

							{error ? <p className="form-error">{error}</p> : null}

							<button type="submit" className="primary" disabled={busy || isPending}>
								{t('booking.create')}
							</button>
						</form>
					</div>
				</div>
			) : null}
		</div>
	)
}
