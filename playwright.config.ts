import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    // Pin the browser locale. Without this Chromium sends Accept-Language:
    // en-US, next-intl detects `en` and redirects /login to /en/login, so the
    // suite silently ran against the English UI. Pinning ru-RU matches the
    // app's defaultLocale and keeps URLs unprefixed.
    locale: 'ru-RU',
    // The dashboard is date-driven, so freeze the zone too.
    timezoneId: 'Asia/Bishkek',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
})
