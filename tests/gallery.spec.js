import {effectCount} from '../site/catalog.js'
import { check, test, expect, go, effects } from './helpers.js'
test('sorted neighbours and back link', async ({ page: p }) => {
  await go(p, '/gallery/')
  const names = () => p.locator('.tile:visible h2').allTextContents()
  const slugs = await p.$$eval('.tile', (e) => e.map((x) => x.dataset.slug))
  expect(effectCount).toBe(108)
  check('catalog tiles', slugs.length === effects.length)
  check('all selected', await p.locator('[name=category][value=""]').isChecked())
  await p.selectOption('[name=sort]', 'name')
  await p.waitForFunction(() => document.querySelector('.tile h2').textContent === 'Alert')
  const n = await names()
  check('alphabetical', JSON.stringify(n) === JSON.stringify([...n].sort((a, b) => a.localeCompare(b, 'en'))))
  await p.locator('.categories label', { hasText: 'Text' }).click()
  await p.waitForFunction(() => document.querySelectorAll('.tile:not([hidden])').length === 9)
  check('url state', p.url().includes('category=text') && p.url().includes('sort=name'), p.url())
  await p.locator('.tile:visible a').first().click()
  await p.waitForSelector('#detail:not([hidden])')
  check(
    'neighbour order',
    (await p.locator('.next span').textContent()) === 'Cipher',
    await p.locator('h1').textContent(),
  )
  await p.locator('.next').click()
  await expect(p.locator('.title-row h1')).toHaveText('Cipher')
  await p.locator('.previous').click()
  await expect(p.locator('.title-row h1')).toHaveText('Assemble')
  await p.locator('.back').click()
  await p.waitForSelector('#gallery:not([hidden])')
  check('filters kept', (await names()).length === 9)
})
test('search, favourites and interactive tiles', async ({ page: p }) => {
  await go(p, '/gallery/')
  const names = () => p.locator('.tile:visible h2').allTextContents()
  await p.fill('.gallery-search input', 'curls paper')
  check('search papier', (await names()).join() === 'Peel', (await names()).join())
  await p.fill('.gallery-search input', 'xyzq')
  check('empty state', await p.locator('.empty').isVisible())
  await p.locator('.empty button').click()
  check('cleared', (await names()).length === effects.length)
  await p.locator('.tile[data-slug=echo] .star').click()
  await p.reload()
  await p.waitForSelector('.tile')
  check(
    'favourite kept',
    (await p.locator('.tile[data-slug=echo] .star').getAttribute('aria-pressed')) === 'true',
  )
  await p.locator('.tile[data-slug=receipt]').scrollIntoViewIfNeeded()
  await p.locator('.tile[data-slug=receipt] [data-save]').click()
  await p.waitForFunction(
    () => document.querySelector('.tile[data-slug=receipt] rdev-receipt').textContent === 'Changes saved.',
  )
  await p.selectOption('[name=sort]', 'favorites')
  await p.waitForFunction(() => document.querySelector('.tile h2').textContent === 'Echo')
  await p.selectOption('[name=sort]', 'name')
  await expect(p.locator('.tile h2').first()).toHaveText('Alert')
  await p.locator('.tile[data-slug=holo]').scrollIntoViewIfNeeded()
  const h = p.locator('.tile[data-slug=holo] rdev-holo')
  await h.scrollIntoViewIfNeeded()
  await h.hover({ position: { x: 20, y: 20 } })
  await p.waitForFunction(
    () =>
      document
        .querySelector('.tile[data-slug=holo] rdev-holo')
        .shadowRoot.querySelector('.card')
        .style.getPropertyValue('--on') === '1',
  )
})

test('restore filters from address', async ({ page }) => {
  await go(page, '/gallery/?category=text&trigger=move&sort=name&q=echo')
  await expect(page.locator('[name=category][value=text]')).toBeChecked()
  await expect(page.locator('[name=trigger]')).toHaveValue('move')
  await expect(page.locator('[name=sort]')).toHaveValue('name')
  await expect(page.locator('.gallery-search input')).toHaveValue('echo')
  await expect(page.locator('.tile:visible h2')).toHaveText(['Echo'])
})
test('text tiles play again when pointed at or focused', async ({ page }) => {
  await go(page, '/gallery/')
  for (const [name, final] of [['assemble', 'Inplace.'], ['cipher', 'Signal'], ['counter', '$24,860']]) {
    const tile = page.locator(`.tile[data-slug=${name}]`)
    await tile.scrollIntoViewIfNeeded()
    const effect = tile.locator('rdev-' + name)
    await expect(effect.locator('b').first()).toBeAttached()
    // Playing again rebuilds the letters.
    await effect.evaluate((e) => {
      e.plays = 0
      new MutationObserver(() => e.plays++).observe(e.shadowRoot.querySelector('[part=text]'), { childList: true })
    })
    await tile.locator('.tile-info').hover()
    await expect.poll(() => effect.evaluate((e) => e.plays)).toBe(1)
    await tile.locator('a').focus()
    await expect.poll(() => effect.evaluate((e) => e.plays)).toBe(2)
    await expect(effect.locator('#read')).toHaveText(name === 'assemble' ? 'In place.' : final)
    if (name === 'cipher') await expect.poll(() => effect.locator('em').allTextContents().then((t) => t.join(''))).toBe(final)
  }
})
// The ticker tile reacts to the whole tile instead, and a template has no element of its own.
const following = effects.filter((effect) => effect.trigger === 'move' && effect.slug !== 'ticker' && !['templates', 'pages'].includes(effect.category))
// In three parts, because heavy neighbours such as Fluid make this slow without a graphics card.
for (const part of [0, 1, 2]) test(`tiles that follow the pointer receive it, part ${part + 1}`, async ({ page }) => {
  await go(page, '/gallery/')
  const size = Math.ceil(following.length / 3)
  for (const { slug } of following.slice(part * size, (part + 1) * size)) {
    const stage = page.locator(`.tile[data-slug=${slug}] .tile-stage`)
    await stage.scrollIntoViewIfNeeded()
    const effect = stage.locator('rdev-' + slug).first()
    await expect(effect).toBeVisible()
    // Scroll effects play inside a small box while the pointer is anywhere on the tile.
    const box = stage.locator('.layout-mini')
    if (await box.count()) {
      await stage.hover()
      await expect.poll(() => box.evaluate((el) => el.scrollTop), slug).toBeGreaterThan(0)
      continue
    }
    await effect.evaluate((el) => el.addEventListener('pointermove', () => (el.dataset.reached = ''), { once: true }))
    await effect.hover()
    await expect(effect, slug).toHaveAttribute('data-reached', '')
  }
})
test('the dock tile grows under the pointer without taking keyboard focus', async ({ page }) => {
  await go(page, '/gallery/')
  const icons = page.locator('.tile[data-slug=dock] rdev-dock > button')
  // Tiles are drawn when they come near the window.
  await page.locator('.tile[data-slug=dock]').scrollIntoViewIfNeeded()
  await icons.first().scrollIntoViewIfNeeded()
  const width = async (index) => (await icons.nth(index).boundingBox()).width
  const rest = await width(2)
  await icons.nth(2).hover()
  await expect.poll(() => width(2)).toBeGreaterThan(rest * 1.3)
  expect(await width(1)).toBeGreaterThan(await width(0))
  expect(await icons.evaluateAll((list) => list.every((icon) => icon.tabIndex === -1))).toBe(true)
})

test('Glimpse previews rows on tile hover and focus, then rests', async ({page}) => {
  await go(page, '/gallery/')
  const tile = page.locator('.tile[data-slug=glimpse]')
  await tile.scrollIntoViewIfNeeded()
  const host = tile.locator('rdev-glimpse')
  await expect(host.locator('a span')).toHaveCount(3)
  await expect.poll(() => host.evaluate(el => el.active)).toBe(true)
  const sheet = host.locator('canvas')
  const {height} = await host.boundingBox()
  await host.hover({position:{x:12, y:height / 6}})
  await expect(sheet).toBeVisible()
  await expect.poll(() => host.evaluate(el => el.index)).toBe(0)
  await host.hover({position:{x:12, y:height * 5 / 6}})
  await expect.poll(() => host.evaluate(el => el.index === 2 && !el.frame)).toBe(true)
  await page.mouse.move(0, 0)
  await expect(sheet).toBeHidden()
  const link = tile.locator('.tile-info a')
  await link.focus()
  await expect(sheet).toBeVisible()
  await link.blur()
  await expect(sheet).toBeHidden()
  await expect.poll(() => host.evaluate(el => el.frame)).toBe(0)
})
