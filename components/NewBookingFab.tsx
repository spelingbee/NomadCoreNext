import Link from 'next/link'

/**
 * Floating action button, ported from the <NuxtLink class="fab"> in
 * pages/index.vue.
 *
 * No hooks, no events: this stays a Server Component and ships zero JavaScript.
 * The href is already locale-prefixed by the caller.
 */
export default function NewBookingFab({ href, label }: { href: string; label: string }) {
	return (
		<Link className="fab" href={href} aria-label={label}>
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
				<path d="M12 5v14M5 12h14" />
			</svg>
		</Link>
	)
}
