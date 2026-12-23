import { existsSync, readFileSync } from 'node:fs'
import { test, expect, go, openCode } from './helpers.js'
import { sections, sectionParts } from '../site/sections.js'
import { sectionCode } from '../site/section-code.js'

const read = (path) => {
  const file = new URL('../examples/' + path, import.meta.url)
  return existsSync(file) ? readFileSync(file, 'utf8') : undefined
}
const parts = (kind, layout) => sectionParts(kind, layout, read)
const layouts = Object.entries(sections).flatMap(([kind, { layouts }]) => Object.keys(layouts).map((layout) => [kind, layout]))
const drawn = async (page, kind, layout) => {
  await page.goto(`/frame/?section=${kind}&layout=${layout}`)
  await expect(page.locator('body > :is(main, div) > .section')).toBeVisible()
}

test('every layout has complete code for each technology', () => {
  expect(layouts).toHaveLength(34)
  for (const [kind, layout] of layouts) {
    const files = parts(kind, layout)
    const tags = [...new Set(Array.from(files.html.matchAll(/<rdev-([\w-]+)/g), ([, name]) => name))]
    for (const technology of ['HTML', 'React', 'Vue', 'Svelte']) {
      const code = sectionCode(files, technology, new Map([['--rdev-paper', '#101418'], ['--rdev-pop', '#c4b1ff']]))
      const name = `${kind}/${layout} ${technology}`
      expect(code, name).not.toMatch(/undefined|\[object|export function connect|(src|href)="\/(photos|fonts)/)
      expect(code, name).toContain('--rdev-pop: #c4b1ff;')
      expect(code, name).toContain('color-scheme: dark;')
      expect(code.includes('connect('), name).toBe(Boolean(files.js))
      if (technology === 'React') expect(code, name).not.toMatch(/ class=|<\/?rdev-|fetchpriority|<br>/)
      else for (const tag of tags) expect(code, name).toContain(`'@rdev-studio/styles/${tag}'`)
    }
  }
})

// The photos come from the repository, so they have to be there before a release.
test('every photo and font of a section has a working address', async ({ request }) => {
  const found = new Set(layouts.flatMap(([kind, layout]) => sectionCode(parts(kind, layout), 'HTML').match(/https:\/\/cdn[^"') ]+/g)).filter((url) => !url.includes('${')))
  // The product page writes these addresses in its script.
  const photos = [...found].find((url) => url.includes('/photos/')).replace(/[^/]+$/, '')
  for (const [, photo, other] of parts('shop', 'product').js.matchAll(/photo:'([\w-]+)', sizes:\[\d+, '([\w-]+)'/g)) for (const name of [photo, other]) found.add(photos + name + '.webp')
  expect(found.size).toBeGreaterThan(15)
  const answers = await Promise.all([...found].map(async (url) => [url, (await request.head(url)).status()]))
  expect(answers.filter(([, status]) => status !== 200)).toEqual([])
})

for (const [kind, layout] of layouts)
  test(`${kind}/${layout} fits wide and narrow windows`, async ({ page }) => {
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 850 })
      await drawn(page, kind, layout)
      expect(await page.evaluate(() => [...document.querySelectorAll('body *')].filter((el) => el.localName.startsWith('rdev-') && !customElements.get(el.localName)).map((el) => el.localName))).toEqual([])
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    }
  })

test('the layout switch changes the preview, the code and the address, and presets keep it', async ({ page }) => {
  await go(page, '/effects/pricing/')
  const frame = page.frameLocator('.section-frame')
  await expect(frame.locator('.plans')).toBeVisible()
  await page.locator('.layouts button', { hasText: 'Build your trip' }).click()
  await expect(frame.locator('.calculator')).toBeVisible()
  await expect(page).toHaveURL(/layout=calculator/)
  await openCode(page, 'Svelte')
  await expect(page.locator('#settings-example')).toContainText('onMount(() => connect(section))')
  await page.locator('[data-action=preset2]').click()
  await expect(frame.locator('.calculator')).toBeVisible()
  await expect(page.locator('#settings-example')).toContainText('color-scheme: dark')
  await page.reload()
  await expect(frame.locator('.calculator')).toBeVisible()
  await expect(page.locator('.layouts [aria-pressed=true]')).toHaveText('Build your trip')
})

test('new colors keep what was typed in the preview', async ({ page }) => {
  await go(page, '/effects/contact/')
  const name = page.frameLocator('.section-frame').locator('#name')
  await name.fill('Ida')
  await page.locator('[data-action=preset1]').click()
  await expect(page.locator('[data-action=preset1]')).toHaveAttribute('aria-checked', 'true')
  await expect(name).toHaveValue('Ida')
})

test('unknown values in the address fall back', async ({ page }) => {
  await page.goto('/frame/?section=heroes&layout=nothing&--rdev-pop=red;}body{display:none')
  await expect(page.locator('main > .peak')).toBeVisible()
  expect(await page.locator('style').last().evaluate((style) => style.textContent)).not.toContain('display:none')
})

test('prices follow the room, the nights, the people and the extras', async ({ page }) => {
  await drawn(page, 'pricing', 'plans')
  await page.getByRole('button', { name: 'Own room' }).click()
  await expect(page.locator('.best rdev-counter')).toHaveAttribute('value', '980')
  await drawn(page, 'pricing', 'calculator')
  await page.locator('#nights').fill('5')
  await page.getByLabel('Camera and tripod').check()
  await expect(page.locator('output rdev-counter')).toHaveAttribute('value', String(5 * 2 * 190 + (90 + 45) * 2))
  await expect(page.locator('.stay')).toHaveText('5 nights, 2 people')
})

test('one night shows at a time and an empty form shows its messages', async ({ page }) => {
  await drawn(page, 'heroes', 'night')
  await page.getByRole('tab', { name: 'Milky Way' }).click()
  await expect(page.locator('.place:visible')).toHaveCount(1)
  await expect(page.locator('.place:visible')).toContainText('Utah')
  await drawn(page, 'contact', 'form')
  await page.getByRole('button', { name: 'Send the message' }).click()
  await expect(page.getByText('Enter your name.')).toBeVisible()
})

test.describe('with less motion', () => {
  test.use({ reducedMotion: 'reduce' })
  test('sections show their content at once', async ({ page }) => {
    await drawn(page, 'heroes', 'grow')
    await expect(page.getByRole('heading', { name: 'Three days on turquoise water' })).toBeVisible()
    await drawn(page, 'testimonials', 'voice')
    await expect(page.locator('figure:visible blockquote')).toHaveText(/never been so cold/)
  })
})
