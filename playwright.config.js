import { defineConfig } from '@playwright/test'
import { firefoxOptions } from './scripts/firefox-home.mjs'
const { CI, BASE_URL, WEBKIT_PATH } = process.env
const heavy = /\/(pages|access)\.spec\.js$/
// The StackBlitz export and the package test our own code, not the browser, so Chromium alone runs them.
const sameInEvery = /\/(open|package)\.spec\.js$/
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: CI ? 2 : 5,
  retries: CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL || 'http://localhost:4173',
    trace: 'on-first-retry',
    viewport: { width: 1440, height: 950 },
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    {
      name: 'webkit',
      testIgnore: [heavy, sameInEvery],
      use: { browserName: 'webkit', launchOptions: WEBKIT_PATH ? { executablePath: WEBKIT_PATH } : {} },
    },
    {
      name: 'firefox',
      testIgnore: [heavy, sameInEvery],
      use: {
        browserName: 'firefox',
        launchOptions: firefoxOptions(),
      },
    },
  ],
  webServer: BASE_URL
    ? undefined
    : {
        command: 'npm run build && npx vite preview --port 4173 --strictPort',
        url: 'http://localhost:4173',
        timeout: 120000,
      },
})
