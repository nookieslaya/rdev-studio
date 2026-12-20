import { check, test, expect, go, effects } from './helpers.js'
test('sorted neighbours and back link', async ({ page: p }) => {
  await go(p, '/gallery/')
  const names = () => p.locator('.tile:visible h2').allTextContents()
  const slugs = await p.$$eval('.tile', (e) => e.map((x) => x.dataset.slug))
  check('catalog tiles', slugs.length === effects.length)
  check('all selected', await p.locator('[name=category][value=""]').isChecked())
  await p.selectOption('[name=sort]', 'name')
  await p.waitForFunction(() => document.querySelector('.tile h2').textContent === 'Aperture')
  const n = await names()
  check('alphabetical', JSON.stringify(n) === JSON.stringify([...n].sort((a, b) => a.localeCompare(b, 'en'))))
  await p.locator('.categories label', { hasText: 'Text' }).click()
  await p.waitForFunction(() => document.querySelectorAll('.tile:not([hidden])').length === 8)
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
  check('filters kept', (await names()).length === 8)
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
  await expect(p.locator('.tile h2').first()).toHaveText('Aperture')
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
