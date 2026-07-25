import { NextResponse } from 'next/server'
import { TOKEN_COOKIE } from '@/lib/session'

/**
 * Clears the session cookie.
 *
 * New route: the Nuxt version cleared the cookie in the browser with
 * useCookie().value = null. That is impossible once the cookie is httpOnly, so
 * the deletion has to happen server-side.
 */
export async function POST() {
	const response = NextResponse.json({ ok: true })
	response.cookies.set(TOKEN_COOKIE, '', { path: '/', maxAge: 0 })
	return response
}
