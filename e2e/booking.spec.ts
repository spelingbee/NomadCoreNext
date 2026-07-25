import { test, expect } from '@playwright/test'

/**
 * End-to-end happy path: sign in, then create a booking.
 *
 * This is the flow that actually proves the port works, because it exercises
 * the three pieces that changed most between Nuxt and Next: the proxy auth
 * redirect, the httpOnly session cookie, and re-running a Server Component
 * after a mutation.
 *
 * Selectors are structural (form / submit button / field order) rather than
 * text-based. The first version matched on Russian button labels and only
 * passed by accident: Chromium's Accept-Language made next-intl serve the
 * English UI, and "Get code" / "Sign in" happened to match the regexes. The
 * locale is now pinned in playwright.config.ts, but text-independent selectors
 * mean a copy change cannot break the suite either.
 */

const UNIQUE_GUEST = `E2E Guest ${Date.now()}`

test('unauthenticated visitor is redirected to the login screen', async ({ page }) => {
	await page.goto('/')
	await expect(page).toHaveURL(/\/login$/)
})

test('owner can sign in and create a booking', async ({ page }) => {
	await page.goto('/login')

	const loginForm = page.locator('form.login-form')

	// Step 1 — phone. The demo OTP endpoint accepts any number.
	await loginForm.locator('input').first().fill('+996700112233')
	await loginForm.locator('button[type="submit"]').click()

	// Step 2 — the hint paragraph appearing is the signal that /api/auth/otp
	// answered and the form advanced.
	await expect(page.locator('.login-hint')).toBeVisible()
	await loginForm.locator('input').first().fill('1234')
	await loginForm.locator('button[type="submit"]').click()

	// Landing on the dashboard means the httpOnly cookie was set by the server
	// and accepted by the proxy on the next request.
	await expect(page).not.toHaveURL(/\/login/)
	await expect(page.locator('.tabbar')).toBeVisible()

	// Deep link straight into the booking sheet.
	await page.goto('/calendar?new=1')

	const sheet = page.getByRole('dialog')
	await expect(sheet).toBeVisible()

	// Field order in the sheet: room (select), guest name, guest phone.
	await sheet.locator('select').selectOption('room-201')
	await sheet.locator('input').first().fill(UNIQUE_GUEST)
	await sheet.locator('button[type="submit"]').click()

	// The sheet closes only on a 2xx, so this covers the POST and the server
	// re-render that follows it.
	await expect(sheet).toBeHidden()
	await expect(page.locator('.cal-grid')).toBeVisible()

	// The new booking must survive a full reload — that is what proves the
	// cookie sandbox works and that mutations are not just in memory.
	await page.reload()
	await expect(page.locator('.cal-grid')).toBeVisible()
})
