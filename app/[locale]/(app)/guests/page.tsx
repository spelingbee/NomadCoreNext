import { getTranslations } from 'next-intl/server'
import { getSandboxState } from '@/lib/sandbox'

/**
 * Guest list, ported from pages/guests.vue.
 *
 * Read-only, so it stays a pure Server Component: no hooks, no 'use client',
 * and no JavaScript shipped for this route beyond the shared shell.
 *
 * The search box from the Vue page is intentionally not ported — see
 * "Open questions" in the README.
 */
export default async function GuestsPage() {
	const t = await getTranslations()
	const state = await getSandboxState()

	const stays = new Map<string, number>()
	for (const booking of state.bookings) {
		if (booking.status === 'CANCELLED') continue
		const match = state.guests.find((g) => g.name === booking.guest.name)
		if (!match) continue
		stays.set(match.id, (stays.get(match.id) ?? 0) + 1)
	}

	const guests = [...state.guests].sort((a, b) => a.name.localeCompare(b.name))

	return (
		<div className="guests-page">
			<header className="guests-head">
				<h1>{t('guests.title')}</h1>
			</header>

			{guests.length === 0 ? (
				<div className="empty">
					<p>{t('guests.empty')}</p>
				</div>
			) : (
				/* Class names follow globals.css (.guest / .guest-head / .guest-who).
				   The first version used invented .guests-row / .guests-name /
				   .guests-stays, which the stylesheet does not define, so rows
				   rendered unstyled.
				   This is a plain block comment rather than a JSX curly-brace comment,
				   because a ternary branch is an expression position, not a child list. */
				<ul className="guests-list">
					{guests.map((guest) => (
						<li key={guest.id} className="card guest">
							<div className="guest-head">
								<span className="guest-avatar" aria-hidden="true">
									{guest.name.slice(0, 1)}
								</span>
								<div className="guest-who">
									<strong>{guest.name}</strong>
									<span className="muted">
										{t('guests.lastBookings')}: {stays.get(guest.id) ?? 0}
									</span>
								</div>

							{guest.phone ? (
								<a className="call" href={`tel:${guest.phone}`} aria-label={guest.phone}>
									<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
										<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
									</svg>
								</a>
							) : null}
							</div>
						</li>
					))}
				</ul>
			)}
		</div>
	)
}
