'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useLocale } from 'next-intl'
import { localeHref } from '@/lib/locale-path'

/**
 * Ported from the logout handler in pages/settings.vue.
 *
 * The token cookie is httpOnly, so it cannot be cleared from the browser the
 * way useCookie().value = null did in Nuxt. The clearing happens in
 * /api/auth/logout and this button only triggers it and navigates.
 */
export default function LogoutButton({ label }: { label: string }) {
	const router = useRouter()
	const locale = useLocale()
	const [busy, setBusy] = useState(false)

	async function logout() {
		setBusy(true)
		try {
			await fetch('/api/auth/logout', { method: 'POST' })
			// Single navigation call — same reason as in the login screen: pairing
			// refresh() with replace() makes the two transitions race and the
			// navigation gets dropped without any error.
			router.replace(localeHref(locale, '/login'))
		} finally {
			setBusy(false)
		}
	}

	return (
		<button type="button" className="danger settings-logout" onClick={logout} disabled={busy}>
			{label}
		</button>
	)
}
