import { cookies } from 'next/headers'

/**
 * Owner session.
 *
 * Ported from composables/useSession.ts. Nuxt's useCookie() was isomorphic: the
 * same call worked in setup code on the server and reactively in the browser.
 * React has no such primitive, so the responsibility is split:
 *   - this module reads the cookie on the server (Server Components, handlers),
 *   - proxy.ts reads it at the edge to guard routes,
 *   - the cookie itself is written by /api/auth/verify and /api/auth/logout so
 *     the token is never handled by client JavaScript.
 */

export const TOKEN_COOKIE = 'nomadcore_token'
export const TOKEN_MAX_AGE = 60 * 60 * 24 * 30

export async function getToken(): Promise<string | null> {
	try {
		const cookieStore = await cookies()
		return cookieStore.get(TOKEN_COOKIE)?.value ?? null
	} catch {
		return null
	}
}

export async function isAuthed(): Promise<boolean> {
	return Boolean(await getToken())
}
