import { getTranslations } from 'next-intl/server'
import { getSandboxState } from '@/lib/sandbox'

/**
 * Rooms and room types, ported from pages/rooms.vue.
 *
 * Read-only in the demo, so this stays a pure Server Component: no hooks, no
 * 'use client', no JavaScript shipped for this route beyond the shared shell.
 *
 * Note that Room stores only roomTypeId — the join to RoomType is done here,
 * exactly as the Vue page did it, rather than being denormalised into the type.
 */
export default async function RoomsPage() {
	const t = await getTranslations()
	const state = await getSandboxState()

	const todayIso = new Date().toISOString().slice(0, 10)
	const typeById = new Map(state.roomTypes.map((type) => [type.id, type]))

	const occupiedRoomIds = new Set(
		state.bookings
			.filter(
				(b) => b.status !== 'CANCELLED' && b.checkIn <= todayIso && b.checkOut > todayIso,
			)
			.map((b) => b.room.id),
	)

	return (
		<div className="rooms-page">
			<header className="rooms-head">
				<h1>{t('rooms.title')}</h1>
			</header>

			<section>
				<h2>{t('rooms.types')}</h2>
				{state.roomTypes.length === 0 ? (
					<div className="empty">
						<p>{t('rooms.emptyTypes')}</p>
					</div>
				) : (
					<ul className="rooms-types">
						{state.roomTypes.map((type) => (
							<li key={type.id} className="card rooms-type">
								<p className="rooms-type-name">{type.name}</p>
								<p className="muted">
									{t('rooms.capacity')}: {type.capacity} · {type.basePrice} сом
								</p>
							</li>
						))}
					</ul>
				)}
			</section>

			<section>
				<h2>{t('rooms.list')}</h2>
				{state.rooms.length === 0 ? (
					<div className="empty">
						<p>{t('rooms.emptyRooms')}</p>
					</div>
				) : (
					<ul className="rooms-list">
						{state.rooms.map((room) => {
							const occupied = occupiedRoomIds.has(room.id)
							return (
								<li key={room.id} className="card rooms-row">
									<div>
										<p className="rooms-label">{room.label}</p>
										<p className="muted">{typeById.get(room.roomTypeId)?.name ?? ''}</p>
									</div>
									<span className={`badge ${occupied ? 'st-CHECKED_IN' : 'st-CONFIRMED'}`}>
										{occupied ? t('calendar.legendCheckedIn') : t('calendar.legendFree')}
									</span>
								</li>
							)
						})}
					</ul>
				)}
			</section>
		</div>
	)
}
