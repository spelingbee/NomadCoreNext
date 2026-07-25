'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'

export interface BookingAction {
	/** Status to PATCH the booking to. */
	next: string
	/** Already-translated label: resolved on the server and passed down. */
	label: string
	variant: 'primary' | 'danger'
}

export interface BookingCardProps {
	id: string
	guestName: string
	guestPhone?: string
	status: string
	statusLabel: string
	meta: string
	actions: BookingAction[]
	highlight?: boolean
}

/**
 * Ported from the repeated <article class="card booking"> block in
 * pages/index.vue.
 *
 * Every prop is a plain string or array of strings. That is deliberate: props
 * that cross the Server -> Client boundary are serialised, so the whole Booking
 * object and the `t` function used to stay on the server. Labels are translated
 * there and handed over already resolved.
 */
export default function BookingCard({
	id,
	guestName,
	guestPhone,
	status,
	statusLabel,
	meta,
	actions,
	highlight = false,
}: BookingCardProps) {
	const router = useRouter()
	const [isPending, startTransition] = useTransition()
	const [busy, setBusy] = useState(false)

	// Double-tap guard, same intent as the `busy` ref in index.vue.
	const disabled = busy || isPending

	async function setStatus(nextStatus: string) {
		if (disabled) return
		setBusy(true)
		try {
			await fetch(`/api/bookings/${id}/status`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ status: nextStatus }),
			})
			// Nuxt re-ran load() by hand. Here the page is a Server Component, so
			// asking the router to refresh re-runs it on the server and streams
			// fresh markup in without a full navigation.
			startTransition(() => router.refresh())
		} finally {
			setBusy(false)
		}
	}

	return (
		<article className={`card booking${highlight ? ' hot-card' : ''}`}>
			<div className="booking-line1">
				<h2 className="booking-name">{guestName}</h2>
				<span className={`badge st-${status}`}>{statusLabel}</span>
			</div>

			<p className="booking-meta muted">{meta}</p>

			<div className="booking-actions">
				{actions.map((action) => (
					<button
						key={action.next}
						type="button"
						className={action.variant}
						disabled={disabled}
						onClick={() => setStatus(action.next)}
					>
						{action.label}
					</button>
				))}

				{guestPhone ? (
					<a className="call" href={`tel:${guestPhone}`} aria-label={guestPhone}>
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
							<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
						</svg>
					</a>
				) : null}
			</div>
		</article>
	)
}
