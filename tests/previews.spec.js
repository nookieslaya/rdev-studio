import { test, expect, effects, go } from './helpers.js'
test.use({ reducedMotion: 'reduce' })
const sizes = [
  [1440, 900],
  [1440, 700],
  [1920, 1080],
  [1024, 768],
  [820, 1180],
  [390, 844],
  [360, 640],
]
function clipped(stages) {
  const failures = []
  for (const stage of stages) {
    const box = stage.getBoundingClientRect()
    if (!box.width) continue
    for (const el of stage.querySelectorAll('*')) {
      if (el.closest('.frame,[hidden]') || el.matches('option,source,style,path,circle,rect')) continue
      // Pointer's strip clips horizontally. Reduced-motion lists can scroll vertically.
      if (el.parentElement.closest('rdev-pointer [data-pointer="Drag"]')) continue
      const list = el.parentElement.closest('.scene.roam, .scene.toss, .scene.glimpse')
      const scrolls = list && getComputedStyle(list).overflowY === 'auto' && list.scrollHeight > list.clientHeight
      // The light of Shine is clipped by its own button.
      if (el.matches('.shine-light')) continue
      // Ticker, Arc and the digits of Stepper clip their own continuous tracks.
      if (el.parentElement.closest('rdev-ticker,rdev-arc,.rd-reel')) continue
      // Scenes that show scrolling have their own scroll box, and closed answers are not drawn.
      if (el.parentElement.closest('.norda-scroll,.layout-mini') || (el.closest('details:not([open])') && !el.closest('summary'))) continue
      // The slides outside a Carousel are cut off by its row.
      if (el.parentElement.closest('rdev-carousel > :first-child')) continue
      // The words of a board are for screen readers; the plates show them.
      if (el.parentElement.closest('rdev-board')) continue
      const r = el.getBoundingClientRect()
      if (r.width < 3 || r.height < 3) continue
      // The lower edges of hero cards deliberately disappear into the stage.
      const sink = el.closest('rdev-heroes rdev-card-fan,.hero-tile rdev-card-fan') && !el.closest('strong')
      // On a low stage the strap of Badge starts above it. The card itself is checked.
      const strap = el.matches('.lanyard, rdev-badge')
      const overflow = Math.round(
        Math.max(strap ? 0 : box.top - r.top, box.left - r.left, r.right - box.right, sink || scrolls ? 0 : r.bottom - box.bottom),
      )
      if (overflow > 2)
        failures.push([stage.closest('.tile')?.dataset.slug, el.localName, el.className, overflow])
    }
  }
  return failures
}
for (const { slug } of [...effects, { slug: 'gallery' }]) {
  test('preview ' + slug, async ({ page }) => {
    test.setTimeout(60000)
    const gallery = slug === 'gallery'
    const stages = page.locator(gallery ? '.tile .tile-stage' : '.stage')
    // Chromium checks every size. The other engines check one wide and one narrow window.
    const chosen = test.info().project.name === 'chromium' ? sizes : sizes.filter(([width, height]) => height === 900 || width === 390)
    for (const [width, height] of chosen) {
      await test.step(width + 'x' + height, async () => {
        await page.setViewportSize({ width, height })
        await go(page, gallery ? '/gallery/' : '/effects/' + slug + '/')
        await expect(stages).toHaveCount(gallery ? effects.length : 1)
        const content = {
          hero: 'rdev-holo',
          'card-fan': 'rdev-holo',
          autoplay: '.autoplay-demo, .autoplay-demo img, .autoplay-demo label',
          glow: '.glow-card',
        }[slug]
        if (content) await expect(stages.locator(content).nth(2)).toBeVisible()
        if (gallery) {
          for (const stage of await stages.all()) {
            await stage.evaluate((e) => e.scrollIntoView({ behavior: 'instant' }))
            await expect(stage.locator(':scope > *').first()).toBeAttached()
          }
        }
        // Photos in a closed list load when it opens.
        await page.evaluate(() => Promise.all([...document.images].filter((img) => img.getClientRects().length).map((img) => img.decode())))
        await expect.poll(() => stages.evaluateAll(clipped)).toEqual([])
        if (slug === 'hero') {
          const titles = page.locator('.stage rdev-holo strong')
          await expect(titles).toHaveCount(5)
          await expect
            .poll(() =>
              titles.evaluateAll((nodes) =>
                nodes.every(
                  (n) =>
                    n.offsetWidth &&
                    n.getBoundingClientRect().bottom < n.closest('.stage').getBoundingClientRect().bottom,
                ),
              ),
            )
            .toBe(true)
        }
        if (['hero', 'card-fan'].includes(slug) && [1440, 820, 390, 360].includes(width) && height !== 700)
          await fan(page)
      })
    }
  })
}
async function fan(page) {
  const input = page.locator('[name=--fan-card]')
  // Wait until the page has fitted the cards to the stage.
  await expect
    .poll(() => input.evaluate((e) => document.querySelector('.stage [style*="--fan-card"]')?.style.getPropertyValue('--fan-card') === e.value + 'px'))
    .toBe(true)
  const value = await input.inputValue()
  const check = async (size) => {
    await expect(input).toHaveValue(size)
    await expect(page.locator('#set---fan-card input[type=number]')).toHaveValue(size)
    await expect(page.locator('#set---fan-card small')).toHaveText('px')
    await expect(page.locator('.stage rdev-card-fan')).toHaveCSS(
      '--fan-card',
      new RegExp('^\\s*' + size + 'px\\s*$'),
    )
  }
  await check(value)
  await input.fill('60')
  await check('60')
  await page.locator('[data-action=reset]').click()
  await check(value)
  for (const name of ['--fan-card', '--fan-step']) {
    const range = page.locator('[name=' + name + ']')
    await range.fill(await range.getAttribute('max'))
  }
  const inside = () =>
    page.locator('.stage').evaluate((stage) => {
      const box = stage.getBoundingClientRect()
      const cards = [...stage.querySelectorAll('rdev-holo')]
      return (
        cards.length >= 3 &&
        cards.every((card) => {
          const r = card.getBoundingClientRect()
          return r.left >= box.left - 1 && r.right <= box.right + 1
        })
      )
    })
  await expect.poll(inside).toBe(true)
  await page.locator('[data-action=reset]').click()
  await check(value)
  await page.setViewportSize({ width: 360, height: 800 })
  await expect.poll(inside).toBe(true)
  await expect
    .poll(async () => {
      const size = await input.inputValue()
      return page
        .locator('.stage rdev-card-fan')
        .evaluate(
          (e, size) => getComputedStyle(e).getPropertyValue('--fan-card').trim() === size + 'px',
          size,
        )
    })
    .toBe(true)
}
