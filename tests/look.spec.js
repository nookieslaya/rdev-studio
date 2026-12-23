import { test, expect, go } from './helpers.js'

const look = page => page.evaluate(() => document.documentElement.dataset.look ?? 'block')
const chosen = page => page.locator('.bar .look [aria-pressed=true]')

test('a chosen look stays on every page and is there before the first paint', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await go(page)
  expect(await look(page)).toBe('block')
  await page.locator('.bar .look button', { hasText: 'Night' }).click()
  await expect.poll(() => look(page)).toBe('night')
  await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content', '#0b0d16')
  // The head script runs while the body does not exist yet.
  await page.addInitScript(() => {
    new MutationObserver((_, observer) => {
      if (!document.body) return
      window.lookAtBody = document.documentElement.dataset.look
      observer.disconnect()
    }).observe(document, { childList: true, subtree: true })
  })
  for (const path of ['/gallery/', '/effects/range/', '/404.html']) {
    await go(page, path)
    expect(await page.evaluate(() => window.lookAtBody)).toBe('night')
    await expect(chosen(page)).toHaveText('Night')
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(19, 22, 34)')
  }
  await page.locator('.bar .look button', { hasText: 'Block' }).click()
  await expect.poll(() => look(page)).toBe('block')
  await page.reload()
  await expect(chosen(page)).toHaveText('Block')
})

test('an unknown stored look falls back to Block', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('rdev-look', 'constructor'))
  await go(page)
  expect(await look(page)).toBe('block')
  await expect(page.locator('.look [aria-pressed=true]')).toHaveText(['Block', 'Block'])
})

test('the search and another tab change the look', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await go(page)
  const other = await page.context().newPage()
  await go(other, '/gallery/')
  await page.locator('.open-search').click()
  await expect(page.locator('#option-look-soft')).toBeHidden()
  await page.keyboard.type('soft')
  await expect(page.locator('#option-look-soft')).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('Enter')
  await expect(page.locator('.palette')).toBeHidden()
  await expect(chosen(page)).toHaveText('Soft')
  await expect.poll(() => look(other)).toBe('soft')
})

test('the phone menu has the switch and nothing gets wider', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await go(page)
  await page.locator('.menu-button').click()
  const night = page.locator('.menu-links .look button', { hasText: 'Night' })
  await expect(night).toBeInViewport({ ratio: 1 })
  expect((await night.boundingBox()).height).toBeGreaterThanOrEqual(44)
  await night.click()
  await expect.poll(() => look(page)).toBe('night')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
})

test('previews keep their colors in every look', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await go(page, '/gallery/')
  const tile = page.locator('.tile').first()
  await expect(tile.locator('.tile-stage')).toHaveCSS('filter', 'none')
  await page.locator('.bar .look button', { hasText: 'Soft' }).click()
  await expect(tile.locator('.tile-stage')).toHaveCSS('filter', 'saturate(0.62)')
  await tile.hover()
  await expect(tile.locator('.tile-stage')).toHaveCSS('filter', 'none')
})
