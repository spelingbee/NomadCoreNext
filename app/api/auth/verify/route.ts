import { NextResponse } from 'next/server'
import { TOKEN_COOKIE, TOKEN_MAX_AGE } from '@/lib/session'

/**
 * Demo OTP verification.
 *
 * The token is written here as an httpOnly cookie instead of being handed to
 * the browser. In the Nuxt version useSession() stored it with useCookie(),
 * which meant client JavaScript could read it; moving the write to the server
 * keeps the token out of the document entirely and lets proxy.ts guard routes
 * before any page code runs.
 */
export async function POST(request: Request) {
	const body = (await request.json().catch(() => ({}))) as {
		phone?: string
		code?: string
	}

	if (!body.phone || !body.code) {
		return NextResponse.json({ error: 'INVALID_CREDENTIALS' }, { status: 400 })
	}

	const accessToken = 'mock-jwt-token-nomadcore-12345'
	const response = NextResponse.json({ accessToken })

	response.cookies.set(TOKEN_COOKIE, accessToken, {
		path: '/',
		maxAge: TOKEN_MAX_AGE,
		httpOnly: true,
		sameSite: 'lax',
	})

	return response
}
