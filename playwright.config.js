import { defineConfig } from '@playwright/test'
const { CI, BASE_URL, WEBKIT_PATH } = process.env
const heavy = /\/(pages|access)\.spec\.js$/
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: CI ? 2 : 3,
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
      testIgnore: heavy,
      use: { browserName: 'webkit', launchOptions: WEBKIT_PATH ? { executablePath: WEBKIT_PATH } : {} },
    },
    { name: 'firefox', testIgnore: heavy, use: { browserName: 'firefox' } },
  ],
  webServer: BASE_URL
    ? undefined
    : {
        command: 'npm run build && npx vite preview --port 4173 --strictPort',
        url: 'http://localhost:4173',
        timeout: 120000,
      },
})
