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
  const image = () => card.evaluate(host => getComputedStyle(host.shadowRoot.querySelector('[part="foil"]'), '::before').backgroundImage)
  const original = await image()
  await page.addStyleTag({ content: `
    #trial::part(foil)::before { background-image: linear-gradient(red, blue); }
    #trial::part(glare) { display: none; }
  ` })
  await expect.poll(image).not.toBe(original)
  await expect.poll(image).toContain('rgb(255, 0, 0)')
  await expect(card.locator('[part="glare"]')).toHaveCSS('display', 'none')
  await card.evaluate(host => host.setAttribute('pattern', 'rainbow'))
  await expect(card.locator('[part="foil"]')).toHaveClass(/rainbow/)
  await expect.poll(image).toContain('rgb(255, 0, 0)')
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

for (const count of [3, 5, 7]) {
  test(`Card Fan fits ${count} cards in 320px`, async ({ page }) => {
    const fan = await addFan(page, count)
    await fan.evaluate(host => host.setAttribute('fit', ''))
    if (count === 7) await fan.evaluate(host => host.style.setProperty('--fan-step', '-12deg'))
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
