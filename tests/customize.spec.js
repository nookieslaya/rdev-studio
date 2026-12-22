import { test, expect, go } from './helpers.js'

test('Magnet highlight opacity follows strength', async ({ page }) => {
  await go(page, '/effects/magnet/')
  await page.evaluate(() => {
    document.body.insertAdjacentHTML('beforeend', '<rdev-magnet id="trial"><label><input type="radio" checked>M</label></rdev-magnet>')
  })
  const opacity = () => page.locator('#trial label').evaluate(label => getComputedStyle(label, '::before').opacity)
  await expect.poll(opacity).toBe('0.2')
  await page.locator('#trial').evaluate(host => host.style.setProperty('--magnet-strength', '.65'))
  await expect.poll(opacity).toBe('0.65')
})

test('Hologram page styles survive a pattern change', async ({ page }) => {
  await go(page, '/effects/holo/')
  await page.evaluate(() => {
    document.body.insertAdjacentHTML('beforeend', '<rdev-holo id="trial">Card</rdev-holo>')
  })
  const card = page.locator('#trial')
  const layer = card.locator('[part="foil"] > div')
  await expect(layer).toHaveCSS('background-image', 'none')
  await expect(layer).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await page.addStyleTag({ content: `
    #trial { --holo-image: linear-gradient(red, blue); }
    #trial::part(glare) { display: none; }
  ` })
  await expect(layer).toHaveCSS('background-color', 'rgb(0, 0, 0)')
  await expect(layer).toHaveCSS('background-image', /linear-gradient/)
  await expect(card.locator('[part="glare"]')).toHaveCSS('display', 'none')
  await card.evaluate(host => host.setAttribute('pattern', 'rainbow'))
  await expect(card.locator('[part="foil"]')).toHaveClass(/rainbow/)
  await expect(layer).toHaveCSS('background-image', /linear-gradient/)
})

async function addFan(page, count) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await go(page, '/effects/card-fan/')
  await page.evaluate(count => {
    const box = document.createElement('div')
    box.style.width = '320px'
    const fan = document.createElement('rdev-card-fan')
    fan.id = 'trial'
    fan.innerHTML = '<div style="aspect-ratio:5/7"></div>'.repeat(count)
    box.append(fan)
    document.body.append(box)
  }, count)
  return page.locator('#trial')
}

for (const [count, step] of [[3], [5], [7, '-12deg'], [5, '60deg']]) {
  test(`Card Fan fits ${count} cards in 320px at ${step ?? 'default step'}`, async ({ page }) => {
    const fan = await addFan(page, count)
    await fan.evaluate(host => host.setAttribute('fit', ''))
    if (step) await fan.evaluate((host, angle) => host.style.setProperty('--fan-step', angle), step)
    await expect.poll(() => fan.evaluate(host => {
      const box = host.parentElement.getBoundingClientRect()
      return [...host.children].every(card => {
        const rect = card.getBoundingClientRect()
        return rect.width > 0 && rect.left >= box.left && rect.right <= box.right
      })
    })).toBe(true)
  })
}

test('Card Fan only shrinks explicit widths with fit and restores them on resize', async ({ page }) => {
  const fan = await addFan(page, 5)
  await fan.evaluate(host => host.style.setProperty('--fan-card', '200px'))
  const width = () => fan.evaluate(host => host.firstElementChild.offsetWidth)
  await expect.poll(width).toBe(200)
  await fan.evaluate(host => host.setAttribute('fit', ''))
  await expect.poll(width).toBeLessThan(200)
  await fan.evaluate(host => { host.parentElement.style.width = '1000px' })
  await expect.poll(width).toBe(200)
})

test('Card Fan fit never enlarges a single card on a narrow screen', async ({ page }) => {
  await page.setViewportSize({width: 375, height: 700})
  const fan = await addFan(page, 1)
  const width = () => fan.evaluate(host => host.firstElementChild.getBoundingClientRect().width)
  await expect.poll(width).toBeCloseTo(375 * .38, 1)
  const original = await width()
  await fan.evaluate(host => host.setAttribute('fit', ''))
  await expect.poll(width).toBe(original)
})

for (const [key, selector, property, original] of [
  ['bevel', '.rim', 'background-color', 'rgba(255, 255, 255, 0.267)'],
  ['fragment', '.fragment-arcs', 'color', 'rgb(118, 235, 194)'],
  ['aperture', '#steel stop:nth-child(2)', 'stop-color', 'rgb(48, 52, 56)']
]) {
  test(`${key} keeps its default until a color is chosen`, async ({ page }) => {
    await go(page, `/effects/${key}/`)
    const layer = page.locator(`.stage rdev-${key}`).locator(selector)
    await expect(layer).toHaveCSS(property, original)
    await page.locator(`.settings [name=--${key}-color]`).evaluate(input => {
      input.value = '#ff0000'
      input.dispatchEvent(new Event('input', {bubbles: true}))
    })
    await expect(page.locator('#settings-example code')).toContainText('#ff0000')
    await expect(layer).not.toHaveCSS(property, original)
    await page.locator('[data-action=reset]').click()
    await expect(layer).toHaveCSS(property, original)
  })
}

test('Autoplay exposes its pointer and label to page CSS', async ({ page }) => {
  await go(page, '/effects/autoplay/')
  await page.addStyleTag({ content: `
    rdev-autoplay::part(pointer) { color: red; }
    rdev-autoplay::part(label) { background-color: blue; }
  ` })
  const demo = page.locator('.stage rdev-autoplay')
  await expect(demo.locator('[part="pointer"]')).toHaveCSS('color', 'rgb(255, 0, 0)')
  await expect(demo.locator('[part="label"]')).toHaveCSS('background-color', 'rgb(0, 0, 255)')
})

test('React props never meet a read-only property of the element', async ({ page }) => {
  const attributes = await import('../react/attributes.js')
  const { properties } = await import('../site/props.js')
  const { componentName } = await import('../site/example.js')
  const passed = Object.entries(properties).flatMap(([slug, rows]) => {
    const props = Object.fromEntries(rows.filter((row) => /^[a-z]/i.test(row[1] ?? '') && row[1] !== 'CSS').map((row) => [row[1], '1']))
    const map = attributes[componentName(slug)] ?? ((same) => same)
    return Object.keys(map(props)).map((name) => [slug, name])
  })
  expect(passed.length).toBeGreaterThan(40)
  await go(page, '/')
  const readOnly = await page.evaluate((list) => list.filter(([, name]) => {
    for (let proto = HTMLElement.prototype; proto; proto = Object.getPrototypeOf(proto)) {
      const own = Object.getOwnPropertyDescriptor(proto, name)
      if (own) return !own.set && !own.writable
    }
  }), passed)
  expect(readOnly).toEqual([])
})
