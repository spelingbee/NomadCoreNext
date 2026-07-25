import { locales, defaultLocale } from '@/i18n/request'

/**
 * Locale-aware path helpers.
 *
 * Nuxt's @nuxtjs/i18n rewrote <NuxtLink to="/calendar"> automatically. Next has
 * no such interception, so every internal link has to be prefixed by hand.
 * With localePrefix: 'as-needed' the default locale (ru) is served without a
 * prefix, so `/calendar` is Russian and `/en/calendar` is English.
 */

/** Turn an app-relative path into a href for the given locale. */
export function localeHref(locale: string, path: string): string {
	const clean = path.startsWith('/') ? path : `/${path}`
	if (locale === defaultLocale) return clean
	return clean === '/' ? `/${locale}` : `/${locale}${clean}`
}

/** Remove a leading locale segment so routes can be compared by pathname. */
export function stripLocale(pathname: string): string {
	for (const locale of locales) {
		if (pathname === `/${locale}`) return '/'
		if (pathname.startsWith(`/${locale}/`)) return pathname.slice(locale.length + 1)
	}
	return pathname || '/'
}

/** Read the locale out of a pathname, falling back to the default. */
export function localeFromPathname(pathname: string): string {
	for (const locale of locales) {
		if (pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)) return locale
	}
	return defaultLocale
}
