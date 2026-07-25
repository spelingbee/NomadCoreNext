import createMiddleware from 'next-intl/middleware'
import { NextRequest, NextResponse } from 'next/server'
import { locales, defaultLocale } from './i18n/request'

/**
 * Edge entry point: locale negotiation + auth guard.
 *
 * Two things happened here that are worth spelling out.
 *
 * 1. The file used to be `middleware.ts`. Next 16 prints
 *    `The "middleware" file convention is deprecated. Please use "proxy"
 *    instead.` on every build, so it was renamed and the default export is now
 *    `proxy`.
 *
 * 2. Nuxt had two separate pieces: @nuxtjs/i18n handled the locale and
 *    middleware/auth.global.ts handled the redirect to /login. Next runs a
 *    single function per request, so they have to be composed by hand: the
 *    auth check runs first and only falls through to next-intl when the request
 *    is allowed to proceed.
 */

const intlMiddleware = createMiddleware({
	locales,
	defaultLocale,
	localePrefix: 'as-needed',
})

const TOKEN_COOKIE = 'nomadcore_token'

/** Strip a leading /ru, /ky or /en so routes can be compared by pathname. */
function stripLocale(pathname: string): string {
	for (const locale of locales) {
		if (pathname === `/${locale}`) return '/'
		if (pathname.startsWith(`/${locale}/`)) return pathname.slice(locale.length + 1)
	}
	return pathname || '/'
}

/** Read the locale from the pathname so redirects keep the user's language. */
function localeFromPathname(pathname: string): string {
	for (const locale of locales) {
		if (pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)) return locale
	}
	return defaultLocale
}

function localeHref(locale: string, path: string): string {
	if (locale === defaultLocale) return path
	return path === '/' ? `/${locale}` : `/${locale}${path}`
}

export default function proxy(request: NextRequest) {
	const { pathname } = request.nextUrl
	const appPath = stripLocale(pathname)
	const locale = localeFromPathname(pathname)
	const isAuthed = Boolean(request.cookies.get(TOKEN_COOKIE)?.value)

	// Port of middleware/auth.global.ts, including its inverse case: a signed-in
	// owner who opens /login is sent to the dashboard.
	if (!isAuthed && appPath !== '/login') {
		const url = request.nextUrl.clone()
		url.pathname = localeHref(locale, '/login')
		return NextResponse.redirect(url)
	}

	if (isAuthed && appPath === '/login') {
		const url = request.nextUrl.clone()
		url.pathname = localeHref(locale, '/')
		return NextResponse.redirect(url)
	}

	return intlMiddleware(request)
}

export const config = {
	// /api is excluded on purpose: route handlers must stay reachable without a
	// locale prefix, and the login endpoints have to work while signed out.
	matcher: ['/', '/(ru|ky|en)/:path*', '/((?!api|_next|_vercel|.*\\..*).*)'],
}
