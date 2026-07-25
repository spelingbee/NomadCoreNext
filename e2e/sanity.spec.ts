import { test, expect } from '@playwright/test'

/**
 * Smoke test.
 *
 * Since the auth guard moved into proxy.ts, an anonymous visit to a locale root
 * is redirected to the login screen. The original assertion ("/ru renders the
 * dashboard") could no longer hold, so the test asserts the redirect instead of
 * being deleted.
 */
test('Sanity E2E - app boots and guards the dashboard', async ({ page }) => {
	await page.goto('/ru')
	await expect(page).toHaveURL(/\/login$/)
	await expect(page.locator('.login')).toBeVisible()
})
