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
  await expect(page.locator('main > *, body > div > *').first()).toBeVisible()
}

test('every layout has complete code for each technology', () => {
  expect(layouts).toHaveLength(40)
  for (const [kind, layout] of layouts) {
    const files = parts(kind, layout)
    for (const technology of ['HTML', 'React', 'Vue', 'Svelte']) {
      const code = sectionCode(files, technology, new Map([['--rdev-paper', '#101418'], ['--rdev-pop', '#c4b1ff']]))
      const name = `${kind}/${layout} ${technology}`
      expect(code, name).not.toMatch(/undefined|\[object|export function connect|(src|href)="\/(photos|fonts)/)
      expect(code, name).not.toMatch(/<style|class(Name)?=/)
      // A page in the Flap look has the colors of the look.
      if (files.look) expect(code, name).toMatch(/look="flap"/)
      else {
        expect(code, name).toMatch(/--rdev-pop'?: '?#c4b1ff/)
        expect(code, name).toMatch(/color-scheme: dark;|colorScheme: 'dark'/)
      }
      expect(code.includes('connect('), name).toBe(Boolean(files.js))
      if (technology === 'React') expect(code, name).not.toMatch(/ class=|<\/?rdev-|fetchpriority|srcset=|<br>/)
      else expect(code, name).toContain(`'@rdev-studio/styles/sections/${files.name}'`)
    }
  }
})

// The photos come from the repository, so they have to be there before a release.
test('every photo and font of a section has a working address', async ({ request }) => {
  const found = new Set(layouts.flatMap(([kind, layout]) => sectionCode(parts(kind, layout), 'HTML').match(/https:\/\/cdn[^"') ]+/g) ?? []).filter((url) => !url.includes('${')))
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
  await expect(frame.locator('rdev-pricing[layout=plans]')).toBeVisible()
  await page.locator('.layouts button', { hasText: 'Build your trip' }).click()
  await expect(frame.locator('rdev-pricing[layout=calculator]')).toBeVisible()
  await expect(page).toHaveURL(/layout=calculator/)
  await openCode(page, 'Svelte')
  await expect(page.locator('#settings-example')).toContainText('layout="calculator"')
  await page.locator('[data-action=preset2]').click()
  await expect(frame.locator('rdev-pricing[layout=calculator]')).toBeVisible()
  await expect(page.locator('#settings-example')).toContainText('--rdev-paper:')
  await page.reload()
  await expect(frame.locator('rdev-pricing[layout=calculator]')).toBeVisible()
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
  await expect(page.locator('rdev-heroes[layout=peak]')).toBeVisible()
  expect(await page.locator('style').last().evaluate((style) => style.textContent)).not.toContain('display:none')
})

test('prices follow the room, the nights, the people and the extras', async ({ page }) => {
  await drawn(page, 'pricing', 'plans')
  await page.getByRole('button', { name: 'Own room' }).click()
  await expect(page.locator('[data-best] rdev-counter')).toHaveAttribute('value', '980')
  await drawn(page, 'pricing', 'calculator')
  await page.locator('#nights').fill('5')
  await page.getByLabel('Camera and tripod').check()
  await expect(page.locator('output rdev-counter')).toHaveAttribute('value', String(5 * 2 * 190 + (90 + 45) * 2))
  await expect(page.locator('dt').first()).toHaveText('Nights: 5 · People: 2')
})

test('one night shows at a time and an empty form shows its messages', async ({ page }) => {
  await drawn(page, 'heroes', 'night')
  await page.getByRole('tab', { name: 'Milky Way' }).click()
  await expect(page.locator('rdev-tabs > [role=tabpanel]:visible')).toHaveCount(1)
  await expect(page.locator('rdev-tabs > [role=tabpanel]:visible')).toContainText('Utah')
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

test('the board of a hero follows the night, also after it is put back', async ({ page }) => {
  await drawn(page, 'heroes', 'board')
  const board = page.locator('rdev-board')
  await expect(page.getByRole('heading')).toHaveText('NightSwim')
  await page.getByRole('button', { name: 'Sat 9' }).click()
  await expect(board).toHaveAttribute('index', '1')
  await expect(page.getByRole('heading')).toHaveText('PaperMoth')
  await expect(page.locator('[aria-live] p:visible')).toHaveText(/^Saturday/)
  await page.locator('rdev-heroes').evaluate((host) => { const { parentNode } = host; host.remove(); parentNode.append(host) })
  await expect(board).toHaveAttribute('index', '0')
  await expect(page.locator('[aria-live] p:visible')).toHaveText(/^Friday/)
})

test('the programme turns to the next week and back', async ({ page }) => {
  await drawn(page, 'features', 'programme')
  const rows = page.locator('tbody tr:visible')
  await expect(rows).toHaveCount(6)
  await page.getByRole('button', { name: 'Next week' }).click()
  await expect(rows.last()).toContainText('Tin Roof')
  await expect(rows.nth(4).locator('rdev-label')).toHaveAttribute('tone', 'accent')
  await expect(rows.nth(1).locator('rdev-label')).not.toHaveAttribute('tone', /./)
  await page.getByRole('button', { name: 'This week' }).click()
  await expect(rows.last()).toContainText('Low Orbit')
  await expect(rows.nth(4).locator('rdev-label')).toHaveAttribute('tone', 'bad')
})

test('a section wears the Flap look in the preview and in the code', async ({ page }) => {
  await go(page, '/effects/pricing/')
  const section = page.frameLocator('.section-frame').locator('rdev-pricing')
  await expect(section).not.toHaveAttribute('look', /./)
  await page.locator('.controls select[name=look]').selectOption('flap')
  await expect(section).toHaveAttribute('look', 'flap')
  await expect(section).toHaveCSS('background-color', 'rgb(29, 17, 36)')
  await page.locator('[data-action=look1]').click()
  await expect(section).toHaveAttribute('look', 'flap coal')
  await openCode(page, 'React')
  await expect(page.locator('#settings-example')).toContainText("import '@rdev-studio/styles/flap'")
  await expect(page.locator('#settings-example')).toContainText('look="flap coal"')
  await page.locator('.controls select[name=look]').selectOption('none')
  await expect(section).not.toHaveAttribute('look', /./)
})
