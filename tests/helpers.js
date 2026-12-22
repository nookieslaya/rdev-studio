import { test as base, expect } from '@playwright/test'
export { expect }
export { effects } from '../site/catalog.js'
export const test = base.extend({
  expected404: ['', { option: true }],
  page: async ({ page, browserName, baseURL, expected404 }, use) => {
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() !== 'error') return
      if (
        expected404 && browserName === 'chromium' &&
        m.location().url === new URL(expected404, baseURL).href &&
        m.text() === 'Failed to load resource: the server responded with a status of 404 (Not Found)'
      ) return
      errors.push(m.text())
    })
    await use(page)
    expect(errors).toEqual([])
  },
})
export async function go(page, path = '/') {
  const response = await page.goto(path)
  expect([200, 304]).toContain(response.status())
  await expect(page.locator('main:visible')).toHaveCount(1)
  await page.evaluate(() => document.fonts.ready.then(() => true))
}
export async function clipboard(page) {
  test.skip(
    !(await page.evaluate(() => {
      try {
        Object.defineProperty(navigator, 'clipboard', {
          value: { writeText: async (text) => (window.copied = text) },
          configurable: true,
        })
        return true
      } catch {
        return false
      }
    })),
    'Clipboard cannot be stubbed',
  )
}

export function check(label, condition, details) {
  expect(condition, details === undefined ? label : label + ' ' + JSON.stringify(details)).toBeTruthy()
}

// The Code tab is the only place on an effect page that shows code.
export async function openCode(page, technology) {
  await page.locator('#show-code').click()
  if (technology) await page.locator('#settings-' + technology).click()
}
