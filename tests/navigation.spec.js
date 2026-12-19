import { check, test, expect, go, effects } from './helpers.js'
test('menu previews and keyboard', async ({ page: p }) => {
  // It visits every effect, over a second each on a slow machine.
  test.setTimeout(120000)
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

  for (const s of await panel.locator('[data-slug]').evaluateAll((a) => a.map((x) => x.dataset.slug))) {
    await p.hover(`.menu-panel [data-slug=${s}]`)
    await p.waitForFunction(
      (s) =>
        document.querySelector(`[data-slug=${s}][data-shown]`) &&
        document.querySelector('.menu-preview .tile-stage').children.length === 1,
      s,
    )
  }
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
  await p.locator('[data-slug=echo]').focus()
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
test('home fan, examples and groups', async ({ page: p, browserName: w }) => {
  await go(p)
  const lit = () =>
    p.evaluate(() =>
      [...document.querySelectorAll('.fan-hero rdev-holo')].map(
        (h) => +h.shadowRoot.querySelector('.card').style.getPropertyValue('--x'),
      ),
    )
  check('five cards in the fan', (await p.locator('.fan-hero rdev-card-fan > a').count()) === 5)
  await p.mouse.move(300, 300)
  await p.waitForFunction(
    () =>
      [...document.querySelectorAll('.fan-hero rdev-holo')]
        .at(-1)
        .shadowRoot.querySelector('.card')
        .style.getPropertyValue('--x') < -0.9,
  )
  const L = await lit()
  await p.mouse.move(1200, 300)
  await p.waitForFunction(
    () =>
      document
        .querySelector('.fan-hero rdev-holo')
        .shadowRoot.querySelector('.card')
        .style.getPropertyValue('--x') > 0.9,
  )
  const R = await lit()
  check(
    'one light reaches every card from the whole page',
    L.every((x, i) => R[i] > x),
  )
  await p.hover('.fan-hero rdev-card-fan > a:nth-child(3)')
  await p.waitForFunction(
    () =>
      new DOMMatrix(
        getComputedStyle(document.querySelector('.fan-hero rdev-card-fan > a:nth-child(3)')).transform,
      ).m42 < -10,
  )
  await p.focus('.hero-actions a:last-child')
  const mac = await p.evaluate(() => navigator.platform.includes('Mac'))
  await p.keyboard.press(mac && w === 'webkit' ? 'Alt+Tab' : 'Tab')
  check(
    'keyboard reaches the first card',
    await p.evaluate(() => document.activeElement === document.querySelector('.fan-hero rdev-card-fan > a')),
  )
  for (const [n, x] of [
    ['React', '<Slats'],
    ['Vue', '<template>'],
    ['Svelte', '<rdev-slats'],
    ['HTML', './lib/index.js'],
  ]) {
    await p.getByRole('tab', { name: n }).click()
    check('tab ' + n, (await p.locator('#framework-code').textContent()).includes(x))
  }
  await p.getByRole('tab', { name: 'HTML' }).press('ArrowRight')
  check(
    'tab keyboard',
    (await p.getByRole('tab', { name: 'React' }).getAttribute('aria-selected')) === 'true',
  )
  await p.locator('.swatches label', { hasText: 'Mint' }).click()
  check(
    'accent reaches form',
    await p.evaluate(
      () =>
        getComputedStyle(document.querySelector('.tune-form')).getPropertyValue('--rdev-accent').trim() ===
        '#7fe0b8',
    ),
  )
  const g = await p.$$eval('.group-card>a', (a) =>
    a.map((x) => [x.href, +x.querySelector('small').textContent]),
  )
  expect(g.length).toBeGreaterThan(0)
  for (const [u, n] of g) {
    await p.goto(u)
    await p.waitForSelector('#gallery:not([hidden])')
    check('group ' + u.split('=').pop() + ' ' + n, (await p.locator('.tile:visible').count()) === n)
  }
})
test('home palette and card', async ({ page: p }) => {
  await go(p)
  await p.keyboard.press('Control+k')
  check('search on home', await p.locator('.palette').isVisible())
  await p.keyboard.press('Escape')
  await p.click('.fan-hero rdev-card-fan > a:nth-child(3)')
  await p.waitForURL('**/effects/diorama/')
})

test('nested search and menu', async ({ page }) => {
  await go(page, '/effects/holo/')
  await page.keyboard.press('Control+k')
  await expect(page.locator('.palette')).toBeVisible()
  await page.keyboard.type('checkbox')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/effects/check-trace/')
  await page.locator('.menu-button').press('Enter')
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
    check(
      'reduced motion: fan open, no animation',
      await q.evaluate(() => {
        const f = document.querySelector('rdev-card-fan').shadowRoot
        return (
          f.querySelectorAll('.place').length === 5 &&
          f.getAnimations().length === 0 &&
          document.documentElement.scrollWidth === 390
        )
      }),
    )
    await go(p, '/effects/holo/')
    await p.locator('.stage rdev-holo').hover()
    await expect(p.locator('.stage rdev-holo .card')).toHaveCSS('transform', 'none')
  })
})
