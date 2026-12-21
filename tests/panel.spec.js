import { test, expect, go, clipboard } from './helpers.js'
import { panels, settingsFor } from '../site/demos/panels.js'
import { properties } from '../site/props.js'

test('panel controls match the reference and presets', () => {
  for (const [id, panel] of Object.entries(panels)) {
    const settings = settingsFor(id)
    for (const s of settings) {
      // Content settings change the preview scene, so they have no reference row.
      if (!s.content) expect(properties[id].some(([name]) => name === s.name)).toBe(true)
      expect(s.raw).toBeDefined()
      for (const v of [s.default, ...panel.presets.map((p) => p.values[s.name])]) {
        if (s.type === 'range') {
          if (v === null && s.raw === 'none') continue
          expect(v).toBeGreaterThanOrEqual(s.min)
          expect(v).toBeLessThanOrEqual(s.max)
          const steps = (v - s.min) / s.step
          expect(steps).toBeCloseTo(Math.round(steps))
        } else if (s.type === 'color') {
          if (v === null) expect(s.raw).toMatch(/^(Canvas(Text)?|Highlight|currentColor|inherit|var\(|color-mix\()/)
          else if (!s.modes?.includes(v)) expect(v).toMatch(/^#[a-f0-9]{6}$/i)
        } else if (s.type === 'choice') expect(Object.hasOwn(s.options, v)).toBe(true)
        else expect(typeof v).toBe(s.type === 'toggle' ? 'boolean' : 'string')
      }
    }
  }
})

test('preset keyboard navigation, edits, history, compare and reset', async ({ page }) => {
  await go(page, '/effects/aurora/')
  const action = (name) => page.locator('[data-action="' + name + '"]').click()
  const speed = page.locator('.settings [name=speed]')
  const preview = page.locator('.stage rdev-aurora')
  const code = page.locator('#settings-example')
  await page.getByRole('radio', { name: 'Midnight' }).press('ArrowRight')
  const dawn = page.getByRole('radio', { name: 'Dawn' })
  await expect(dawn).toBeFocused()
  await expect(dawn).toBeChecked()
  await speed.fill('1.5')
  await expect(preview).toHaveAttribute('speed', '1.5')
  await expect(code).toContainText('speed="1.5"')
  await expect(page.locator('#count')).toHaveText('Dawn · 1 edit')
  await speed.press('Control+z')
  await expect(speed).toHaveValue('1.2')
  await action('redo')
  await expect(speed).toHaveValue('1.5')
  await action('compare')
  await expect(page.locator('#badge')).toBeVisible()
  await expect(preview).toHaveAttribute('speed', '0.8')
  await action('compare')
  await expect(preview).toHaveAttribute('speed', '1.5')
  await action('restore')
  await expect(speed).toHaveValue('1.2')
  await action('reset')
  await expect(speed).toHaveValue('0.8')
  await page.locator('#scope [value=changes]').click()
  await expect(code).not.toContainText('speed=')
})

test('copy link restores changes and ignores invalid settings', async ({ page }) => {
  await go(page, '/effects/aurora/')
  await clipboard(page)
  await page.locator('.settings [name=speed]').fill('1.5')
  await page.locator('[data-action=share]').click()
  await expect(page.locator('#notice')).toContainText('Link copied')
  const url = new URL(await page.evaluate(() => window.copied))
  expect(url.search).toBe('?speed=1.5')
  url.searchParams.set('height', 'oops')
  await go(page, url.href)
  await expect(page.locator('.settings [name=speed]')).toHaveValue('1.5')
  await expect(page.locator('.settings [name=height]')).toHaveValue('1.2')
})

test('mobile layout, live reduced motion and shuffle lock', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await go(page, '/effects/aurora/')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.locator('[data-action=lock-speed]').click()
  await page.locator('[data-action=shuffle]').click()
  await expect(page.locator('.settings [name=speed]')).toHaveValue('0.8')
  await expect(page.locator('.controls')).toHaveCSS('transition-duration', '0s')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  const box = (selector) => page.locator(selector).boundingBox()
  expect((await box('.settings-code')).y).toBeLessThan((await box('.settings-table')).y)
  // The preview keeps its full height so scenes are not cut.
  await expect(page.locator('.customize > .preview')).not.toHaveCSS('position', 'sticky')
})
