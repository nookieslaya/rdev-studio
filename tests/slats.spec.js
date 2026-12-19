import { test, expect, go } from './helpers.js'
test.use({ reducedMotion: 'reduce' })
// A 400 x 200 image in a 100 x 200 box makes each expected crop explicit.
const cases = [
  ['fill', 'center', 0, 0, 100, 200],
  ['cover', 'center', -150, 0, 400, 200],
  ['cover', 'left', 0, 0, 400, 200],
  ['cover', 'right 10px top 0', -310, 0, 400, 200],
  ['contain', 'center', 0, 75, 100, 50],
  ['contain', 'bottom', 0, 150, 100, 50],
  ['none', 'center', -150, 0, 400, 200],
  ['scale-down', 'center', 0, 75, 100, 50],
]
for (const orientation of ['vertical', 'horizontal']) {
  test('slats ' + orientation, async ({ page }) => {
    await go(page, '/gallery/')
    for (const [fit, position, ...expected] of cases) {
      await page.mouse.move(0, 0)
      await page.evaluate(
        async ({ orientation, fit, position }) => {
          const canvas = document.createElement('canvas')
          canvas.width = 400
          canvas.height = 200
          document.body.innerHTML =
            '<rdev-slats count="9" style="width:100px;margin:40px" orientation="' +
            orientation +
            '"><img></rdev-slats>'
          const img = document.querySelector('img')
          Object.assign(img.style, {
            width: '100px',
            height: '200px',
            objectFit: fit,
            objectPosition: position,
          })
          img.src = canvas.toDataURL()
          await img.decode()
        },
        { orientation, fit, position },
      )
      const el = page.locator('rdev-slats')
      await expect(el.locator('.strip')).toHaveCount(9)
      await expect(el.locator('.strip').first()).not.toHaveCSS('transform', 'none')
      await el.hover()
      await expect(el.locator('.joined .whole')).toHaveCSS('opacity', '1')
      const crops = await el.evaluate((host) => {
        const box = host.getBoundingClientRect()
        return [...host.shadowRoot.querySelectorAll('.whole,.strip')].map((part) => {
          const r = part.getBoundingClientRect()
          const [w, h] = part.style.backgroundSize.split(' ').map(parseFloat)
          const [x, y] = part.style.backgroundPosition.split(' ').map(parseFloat)
          const width = (r.width * w) / 100,
            height = (r.height * h) / 100
          return [
            r.left - box.left + ((r.width - width) * x) / 100,
            r.top - box.top + ((r.height - height) * y) / 100,
            width,
            height,
          ]
        })
      })
      expect(crops).toHaveLength(10)
      for (const crop of crops)
        for (const [i, value] of crop.entries())
          expect(Math.abs(value - expected[i]), fit + ' ' + position + ' ' + crop).toBeLessThan(1)
    }
  })
}
