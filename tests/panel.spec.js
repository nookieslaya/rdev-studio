import { test, expect, effects, go, clipboard, openCode } from './helpers.js'
import { isExample } from '../site/catalog.js'
import { panels, settingsFor } from '../site/demos/panels.js'
import { properties } from '../site/props.js'
import { example } from '../site/example.js'

test('panel controls match the reference and presets', () => {
  for (const [id, panel] of Object.entries(panels)) {
    const settings = settingsFor(id)
    for (const s of settings) {
      // Content settings change the preview scene, so they have no reference row.
      if (!s.content) expect(properties[id].some(([name]) => name === s.name)).toBe(true)
      expect(s.raw).toBeDefined()
      for (const v of [s.default, ...panel.presets.map((p) => p.values[s.name])]) {
        if (s.type === 'range') {
          if (v === null && ['--fan-card','--fan-step'].includes(s.name)) {
            expect(s.inherited).toBeGreaterThanOrEqual(s.min)
            expect(s.inherited).toBeLessThanOrEqual(s.max)
            continue
          }
          if (v === null && (s.raw === 'none' || s.raw === 'follows the pointer')) continue
          expect(v).toBeGreaterThanOrEqual(s.min)
          expect(v).toBeLessThanOrEqual(s.max)
          const steps = (v - s.min) / s.step
          expect(steps).toBeCloseTo(Math.round(steps))
        } else if (s.type === 'color') {
          if (v === null) expect(s.raw).toMatch(/^(transparent$|text color$|--rdev-accent$|Canvas(Text)?|Highlight|currentColor|inherit|var\(|color-mix\()/)
          else if (!s.modes?.includes(v)) expect(v).toMatch(/^#[a-f0-9]{6}$/i)
        } else if (s.type === 'choice') expect(Object.hasOwn(s.options, v)).toBe(true)
        else expect(typeof v).toBe(s.type === 'toggle' ? 'boolean' : 'string')
      }
    }
  }
})

test('every element preset has code in each supported format', () => {
  for (const [id, panel] of Object.entries(panels).filter(([id]) => !isExample(effects.find(({ slug }) => slug === id))))
    for (const { values } of panel.presets)
      for (const format of ['HTML', 'React', 'Vue', 'Svelte']) {
        const set = Object.entries(values).filter(([, v]) => v != null && v !== false)
        const code = example(id, format, new Map(set.map(([k, v]) => [k, v === true ? '' : String(v)])))
        expect(code.map(([line]) => line).join('\n'), id + ' ' + format).not.toMatch(/undefined|\[object/)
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
  await openCode(page)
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
  await openCode(page)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  // The preview keeps its full height so scenes are not cut.
  await expect(page.locator('#view')).not.toHaveCSS('position', 'sticky')
})

test('form customization keeps the saved preset and edits its confirmation safely', async ({page}) => {
  await go(page, '/effects/receipt/')
  const field = page.locator('.stage #preset')
  await field.fill('Evening')
  await page.locator('.stage button[type=submit]').click()
  await page.locator('.settings [name=--rdev-duration]').fill('400')
  await expect(field).toHaveValue('Evening')
  await page.locator('.settings [name=confirmation]').fill('Saved <b>{name}</b>')
  await expect(page.locator('.stage rdev-receipt')).toHaveText('Saved <b>Evening</b>')
  await openCode(page, 'HTML')
  await expect(page.locator('#settings-example code')).toContainText("'Saved \\u003cb>{name}")
  await page.locator('[data-action=undo]').click()
  await expect(page.locator('.stage rdev-receipt')).toHaveText('Preset “Evening” saved.')
})

test('Hologram keeps edited content across foil changes and escapes it in code', async ({page}) => {
  await go(page, '/effects/holo/')
  const card = page.locator('.stage rdev-holo')
  await page.locator('.settings [name=headline]').fill('Fox <b>{x}')
  await page.locator('.settings [name=photo]').selectOption('wave')
  await page.locator('.settings [name=pattern]').selectOption('cracked')
  await expect(card).toHaveAttribute('pattern', 'cracked')
  await expect(card.locator('strong')).toHaveText('Fox <b>{x}')
  await expect(card.locator('img')).toHaveAttribute('src', '/photos/wave.webp')
  const code = page.locator('#settings-example code')
  for (const format of ['HTML', 'React', 'Vue', 'Svelte']) {
    await openCode(page, format)
    await expect(code).toContainText('Fox &lt;b&gt;&#123;x&#125;')
    await expect(code).toContainText('/photos/wave.webp')
  }
})

test('template edits preserve form state and escape the hero headline', async ({page}) => {
  await go(page, '/effects/preset/')
  const title = page.locator('#preset-name')
  await title.fill('Sunset')
  await page.locator('[data-action=preset1]').click()
  await expect(title).toHaveValue('Sunset')
  await expect(page.locator('#settings-example')).toContainText('#d1f68a')
  await page.locator('[data-action=reset]').click()
  await expect(title).toHaveValue('')
  await go(page, '/effects/hero/')
  await page.locator('.settings [name=headline]').fill('A <b>{B}')
  await expect(page.locator('.stage h2')).toHaveText('A <b>{B}')
  await openCode(page, 'React')
  await expect(page.locator('#settings-example')).toContainText('A &lt;b&gt;&#123;B&#125;')
  await expect(page.locator('#settings-example')).not.toContainText("'--fan-card':")
})

test('color swatches open in a popup and close on scroll', async ({ page }) => {
  await go(page, '/effects/toss/')
  const row = page.locator('#set---pill-1')
  const swatches = row.locator('rdev-color > span')
  await expect(swatches).toBeHidden()
  await row.locator('rdev-color > button').click()
  await expect(swatches).toBeVisible()
  await expect(swatches).toBeInViewport({ ratio: 1 })
  await swatches.locator('button').nth(3).click()
  await expect(row.locator('[name=--pill-1]')).toHaveValue('#5831cc')
  await page.keyboard.press('Escape')
  await expect(swatches).toBeHidden()
  await row.locator('rdev-color > button').click()
  await page.locator('.controls .body').evaluate(body => body.scrollBy(0, 40))
  await expect(swatches).toBeHidden()
})

test('phones keep a small preview above the panel', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await go(page, '/effects/toss/')
  const stage = page.locator('.stage')
  const width = await stage.evaluate(el => el.offsetWidth)
  await page.locator('#set---pill-3').evaluate(row => row.scrollIntoView({ block: 'center' }))
  await expect(stage).toHaveClass(/mini/)
  // A scaled box can miss a full ratio by a rounding error.
  await expect(stage).toBeInViewport({ ratio: .99 })
  expect(await stage.evaluate(el => el.offsetWidth)).toBe(width)
  await page.evaluate(() => scrollTo(0, 0))
  await expect(stage).not.toHaveClass(/mini/)
})

for (const [slug, text] of [['color', 'input[type=text]'], ['range', 'label input']])
  test(`${slug} keeps its field readable on a dark preset`, async ({ page }) => {
    await go(page, `/effects/${slug}/`)
    const field = page.locator(`.stage rdev-${slug} ${text}`)
    await page.getByRole('radio', { name: 'Night' }).click()
    await expect(field).toHaveCSS('color', 'rgb(255, 255, 255)')
    await expect(page.locator('#settings-example')).toContainText(`--${slug}-ink: #ffffff;`)
    await page.locator('[data-action=compare]').click()
    await expect(field).toHaveCSS('color', 'rgb(32, 37, 31)')
    await page.locator('[data-action=compare]').click()
    await page.getByRole('radio', { name: 'Clay' }).click()
    await expect(field).toHaveCSS('color', 'rgb(32, 37, 31)')
    await expect(page.locator('#settings-example')).not.toContainText(`--${slug}-ink: #ffffff;`)
  })
