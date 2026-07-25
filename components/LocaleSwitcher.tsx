'use client'

import { useRouter, usePathname } from 'next/navigation'
import { useLocale } from 'next-intl'
import { useTransition } from 'react'
import { localeHref, stripLocale } from '@/lib/locale-path'
import { locales } from '@/i18n/request'

const LABELS: Record<string, string> = {
	ru: 'Русский',
	ky: 'Кыргызча',
	en: 'English',
}

/**
 * Locale switcher, ported from the <select> in pages/settings.vue.
 *
 * Nuxt i18n exposed switchLocalePath(). Here the swap is done by hand: strip
 * the current prefix off the pathname, then re-prefix for the target locale.
 * With localePrefix: 'as-needed' the default locale (ru) carries no prefix,
 * which is why localeHref() has to special-case it.
 */
export default function LocaleSwitcher({ label }: { label: string }) {
	const locale = useLocale()
	const pathname = usePathname()
	const router = useRouter()
	const [isPending, startTransition] = useTransition()

	function change(next: string) {
		const target = localeHref(next, stripLocale(pathname))
		startTransition(() => {
			router.replace(target)
			router.refresh()
		})
	}

	return (
		<label className="field">
			<span>{label}</span>
			<select value={locale} disabled={isPending} onChange={(e) => change(e.target.value)}>
				{locales.map((code) => (
					<option key={code} value={code}>
						{LABELS[code] ?? code}
					</option>
				))}
			</select>
		</label>
	)
}
