import { categories } from '../site/catalog.js'
import { check, test, expect, go, effects } from './helpers.js'
test('menu previews and keyboard', async ({ page: p }) => {
  // It visits every effect, over a second each on a slow machine.
  test.setTimeout(240000)
  await go(p)
  const panel = p.locator('.menu-panel')
  await p.hover('.menu-button')
  await panel.waitFor({ state: 'visible' })
  await p.click('.menu-button')
  check('click keeps it open', await panel.isVisible())
  await p.hover('.menu-panel [data-slug=holo]')
  await p.waitForSelector('.menu-preview .collectible')
  check('catalog links', (await panel.locator('[data-slug]').count()) === effects.length)
  await p.waitForFunction(
    () =>
      document
        .querySelector('.menu-preview rdev-holo:has(.collectible)')
        ?.shadowRoot.querySelector('.card')
        .style.getPropertyValue('--on') > 0.5,
  )
  check(
    'card keeps its own text',
    (await p.locator('.menu-preview .collectible strong').textContent()) === 'Forest Guard' &&
      (await p.locator('.menu-preview > strong').textContent()) === 'Hologram',
  )

  let shown
  for (const s of await panel.locator('[data-slug]').evaluateAll((a) => a.map((x) => x.dataset.slug))) {
    const category = effects.find(effect => effect.slug === s).category
    if (category !== shown) await panel.locator(`[data-group="${category}"]`).click()
    shown = category
    await p.hover(`.menu-panel [data-slug=${s}]`)
    await p.waitForFunction(
      (s) =>
        document.querySelector(`[data-slug=${s}][data-shown]`) &&
        document.querySelector('.menu-preview .tile-stage').children.length === 1,
      s,
    )
  }
  await panel.locator('[data-group=photos]').click()
  await p.hover('.menu-panel [data-slug=peel]')
  await p.waitForFunction(
    () =>
      parseFloat(
        document
          .querySelector('.menu-preview rdev-peel')
          ?.shadowRoot.querySelector('.surface')
          .style.getPropertyValue('--rdev-peel-length'),
      ) > 100,
  )
  await p.mouse.move(700, 900)
  await panel.waitFor({ state: 'hidden' })
  await p.focus('.menu-button')
  await p.keyboard.press('Enter')
  await panel.waitFor({ state: 'visible' })
  await panel.locator('[data-group=text]').focus()
  await panel.locator('[data-slug=echo]').focus()
  check('focus updates preview', (await p.locator('.menu-preview > strong').textContent()) === 'Echo')
  await p.keyboard.press('Escape')
  check(
    'escape closes, focus returns',
    (await panel.isHidden()) && (await p.evaluate(() => document.activeElement.className === 'menu-button')),
  )
  await p.hover('.menu-button')
  await panel.waitFor({ state: 'visible' })
  await p.click('.menu-panel [data-slug=raster]')
  await p.waitForURL('**/effects/raster/')
})
test('the opening shows five effects and keeps the words', async ({ page }) => {
  await go(page)
  const live = page.locator('.opening-live')
  for (const name of ['Peek', 'Aurora', 'Trail', 'Fluid', 'Squish']) {
    await page.locator('.dial button', { hasText: name }).click()
    await expect(live.locator('rdev-' + name.toLowerCase())).toBeVisible()
    await expect(page.locator('#home h1')).toHaveCount(1)
    await expect(live.getByRole('link', { name: 'Browse effects' })).toBeVisible()
    await expect(page.locator('.dial [role=status]')).not.toBeEmpty()
  }
})
for (const [graphics, first] of [[true, 'fluid'], [false, 'trail']]) {
  test(`the opening starts with ${first} ${graphics ? 'on' : 'without'} a graphics card`, async ({ page }) => {
    await page.addInitScript((graphics) => {
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, options) {
        if (!options?.failIfMajorPerformanceCaveat) return get.call(this, type, options)
        return { getExtension: () => null, getParameter: () => graphics ? 'Apple GPU' : 'Google SwiftShader' }
      }
    }, graphics)
    await go(page)
    await expect(page.locator('.opening-live rdev-' + first)).toBeVisible()
    await expect(page.locator('.dial [aria-pressed=true]')).toHaveText(first, { ignoreCase: true })
  })
}
test('Peek in the opening turns over with Enter and with a click', async ({ page }) => {
  await go(page)
  await page.locator('.dial button', { hasText: 'Peek' }).click()
  const peek = page.locator('.opening-live rdev-peek')
  await expect(peek).toHaveAttribute('aria-pressed', 'false')
  await peek.press('Enter')
  await expect(peek).toHaveAttribute('aria-pressed', 'true')
  await peek.click({ position: { x: 900, y: 120 } })
  await expect(peek).toHaveAttribute('aria-pressed', 'false')
})
test('one photo in five effects', async ({ page }) => {
  await go(page)
  const items = page.locator('.same li')
  await expect(items).toHaveCount(5)
  for (const item of await items.all()) {
    const tag = await item.locator('.same-live > *').evaluate((el) => el.localName)
    await expect(item.locator('a')).toHaveAttribute('href', `/effects/${tag.replace('rdev-', '')}/`)
  }
  const heights = await items.locator('.same-live').evaluateAll((all) => all.map((el) => Math.round(el.getBoundingClientRect().height)))
  expect(new Set(heights).size).toBe(1)
})
test('home category links open the right number of effects', async ({ page }) => {
  await go(page)
  const targets = []
  for (const button of await page.locator('.kinds ul button').all()) {
    await button.click()
    targets.push([await page.locator('.kind > .text-link').getAttribute('href'), Number(await button.locator('small').textContent())])
  }
  expect(targets).toHaveLength(10)
  for (const [url, count] of targets) {
    await page.goto(url)
    await expect(page.locator('.tile:visible')).toHaveCount(count)
  }
})
test('home palette', async ({ page: p }) => {
  await go(p)
  await p.keyboard.press('Control+k')
  check('search on home', await p.locator('.palette').isVisible())
})

test('nested search and menu', async ({ page }) => {
  await go(page, '/effects/holo/')
  await page.keyboard.press('Control+k')
  await expect(page.locator('.palette')).toBeVisible()
  await page.keyboard.type('checkbox')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/effects/check-trace/')
  await page.locator('.menu-button').press('Enter')
  await expect(page.locator('#tab-forms')).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('.menu-panel [data-slug=check-trace]')).toHaveAttribute('aria-current', 'page')
  await page.locator('#tab-backgrounds').click()
  await page.locator('.menu-panel [data-slug=flow]').click()
  await expect(page).toHaveURL('/effects/flow/')
})
test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })
  test('tap menu', async ({ page: p }) => {
    const m = p
    await go(m)
    await m.waitForSelector('#home:not([hidden])')
    await m.tap('.menu-button')
    await m.locator('.menu-panel').waitFor({ state: 'visible' })
    check('mobile width', (await m.evaluate(() => document.documentElement.scrollWidth)) === 390)
    await m.tap('.menu-links a:last-child')
    check('mobile: install link closes menu', await m.locator('.menu-panel').isHidden())
  })
  test('reduced motion', async ({ page: p }) => {
    await p.emulateMedia({ reducedMotion: 'reduce' })
    const q = p
    await go(q)
    await q.waitForSelector('#home:not([hidden])')
    // Nothing moves by itself, once the colors of the page have settled.
    await expect(q.locator('.words rdev-rotor')).toBeVisible()
    await expect.poll(() => q.evaluate(() => document.getAnimations().length)).toBe(0)
    expect(await q.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
    await go(p, '/effects/holo/')
    await p.locator('.stage rdev-holo').hover()
    await expect(p.locator('.stage rdev-holo .card')).toHaveCSS('transform', 'none')
  })
})

test('category tabs, preview, panel bounds and responsive semantics', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.clock.install()
  await go(page)
  const panel = page.locator('.menu-panel')
  await page.locator('.menu-button').press('Enter')
  await expect(panel.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical')
  await expect(panel.getByRole('tabpanel')).toHaveId('list-photo')
  const box = await panel.boundingBox()
  expect(box.y + box.height).toBeLessThanOrEqual(720)
  expect(box.x + box.width).toBeLessThanOrEqual(1280)
  const links = await panel.locator('a[data-slug]').evaluateAll(nodes => nodes.map(a => a.pathname).sort())
  expect(links).toEqual(effects.map(e => `/effects/${e.slug}/`).sort())

  await page.locator('#tab-photo').hover()
  const last = panel.locator('#list-photo [data-slug]').last()
  const target = await last.boundingBox()
  // Time stands still on the way, so a busy machine does not look like a resting pointer.
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000))
  await page.mouse.move(target.x + 10, target.y + 10, { steps: 20 })
  await page.clock.runFor(400)
  await expect(panel.getByRole('tabpanel')).toHaveId('list-photo')
  await expect(last).toHaveAttribute('data-shown', '')
  await page.clock.resume()
  await page.locator('#tab-text').hover()
  await expect(panel.getByRole('tabpanel')).toHaveId('list-text')
  await expect(panel.locator('.menu-preview > strong')).toHaveText(effects.find(e => e.category === 'text').title)
  await page.locator('#tab-cards').click()
  await expect(panel.getByRole('tabpanel')).toHaveId('list-cards')
  await page.locator('#tab-cards').focus()
  for (const [key, id] of [['ArrowUp', 'photos'], ['Home', 'photo'], ['End', 'templates'], ['ArrowDown', 'photo']]) {
    await page.keyboard.press(key)
    await expect(panel.getByRole('tab', { selected: true })).toHaveId('tab-' + id)
    await expect(page.locator('#tab-' + id)).toBeFocused()
  }
  const mac = await page.evaluate(() => navigator.platform.includes('Mac'))
  await page.keyboard.press(mac && browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
  await expect(panel.getByRole('link', { name: 'View all' })).toBeFocused()
  await page.setViewportSize({ width: 1000, height: 720 })
  await expect(page.locator('#tab-photo')).toHaveAttribute('aria-expanded', 'true')
  await expect(panel.locator('[role=tab]')).toHaveCount(0)
  await page.locator('#tab-forms').click()
  await page.setViewportSize({ width: 1001, height: 720 })
  await expect(panel.getByRole('tabpanel')).toHaveId('list-forms')
  await expect(panel.locator('button[aria-expanded]')).toHaveCount(0)
})

test.describe('small phone accordion', () => {
  test.use({ viewport: { width: 360, height: 640 }, hasTouch: true })
  test('only one category expands', async ({ page }) => {
    await go(page)
    await page.tap('.menu-button')
    const panel = page.locator('.menu-panel')
    await expect(panel.locator('.menu-preview')).toBeHidden()
    await expect(page.locator('#tab-photo')).toHaveAttribute('aria-expanded', 'true')
    await page.tap('#tab-text')
    await expect(page.locator('#tab-photo')).toHaveAttribute('aria-expanded', 'false')
    await expect(panel.locator('section:visible')).toHaveCount(1)
    await expect(panel.locator('[data-slug=echo]')).toBeVisible()
    expect(await panel.evaluate(el => el.scrollHeight > el.clientHeight && el.scrollWidth <= el.clientWidth)).toBe(true)
  })
})

for (const width of [360, 820, 1440]) {
  test('home categories at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await go(page)
    const buttons = page.locator('.kinds ul button')
    expect((await buttons.evaluateAll(nodes => nodes.map(n => n.value))).sort()).toEqual(Object.keys(categories).filter(id => id !== 'templates').sort())
    const live = page.locator('.kind-live')
    for (const button of await buttons.all()) {
      await button.click()
      await expect(button).toHaveAttribute('aria-pressed', 'true')
      await expect(page.locator('.kinds [aria-pressed=true]')).toHaveCount(1)
      const slug = (await page.locator('.kind-name a').getAttribute('href')).split('/')[2]
      expect(effects.find(effect => effect.slug === slug).category).toBe(await button.getAttribute('value'))
      await expect(live.locator('rdev-' + slug)).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
  })
}
