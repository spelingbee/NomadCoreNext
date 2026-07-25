import { test, expect } from '@playwright/test'

test('Sanity E2E - app loads successfully', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/Create Next App|NomadCore/)
})
