import { test, expect, go } from './helpers.js'

test.use({ reducedMotion: 'reduce' })
for (const [width, height, deviceScaleFactor, look = 'block'] of [
  [1440, 900, 1],
  [720, 450, 2],
  [390, 844, 2],
  [1440, 900, 1, 'soft'],
  [390, 844, 2, 'soft'],
  [1440, 900, 1, 'night'],
  [390, 844, 2, 'night'],
]) {
  test.describe((width === 720 ? '200% zoom' : width) + ' ' + look, () => {
    test.use({ viewport: { width, height }, deviceScaleFactor })
    for (const path of [
      '/',
      '/404.html',
      '/gallery/',
      '/effects/flow/',
      '/effects/hero/',
      '/effects/glow/',
      '/effects/preset/',
      '/effects/heroes/',
      '/effects/contact/',
      '/frame/?section=pricing&layout=plans',
      '/frame/?section=contact&layout=form',
      '/frame/?section=faq&layout=beside',
      '/effects/company/',
      '/frame/?section=company&layout=home',
      '/frame/?section=company&layout=lights',
      '/frame/?section=shop&layout=shop',
      '/frame/?section=shop&layout=product',
      '/frame/?section=app&layout=tonight',
      '/frame/?section=app&layout=bookings',
    ]) {
      test(path, async ({ page: p }) => {
        await p.addInitScript(name => localStorage.setItem('rdev-look', name), look)
        await go(p, path)
        const r = await p.evaluate(() => {
          const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
          const rgb = (s) => {
            cv.clearRect(0, 0, 1, 1)
            cv.fillStyle = s
            cv.fillRect(0, 0, 1, 1)
            const q = cv.getImageData(0, 0, 1, 1).data
            return [q[0], q[1], q[2], q[3] / 255]
          }
          const L = (c) => {
            const f = c.slice(0, 3).map((v) => {
              v /= 255
              return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
            })
            return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]
          }
          const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1)
          const bad = {}
          let min = 99,
            count = 0
          const t = document.createTreeWalker(document.body, 4)
          while (t.nextNode()) {
            const e = t.currentNode.parentElement
            if (
              !t.currentNode.textContent.trim() ||
              !e.getClientRects().length ||
              /SCRIPT|STYLE|OPTION/.test(e.tagName) ||
              e.closest('.tile-stage,.stage,.kind-live,.hero-card,rdev-holo,rdev-flow,[disabled]')
            )
              continue
            const cs = getComputedStyle(e)
            if (cs.visibility === 'hidden' || parseFloat(cs.fontSize) < 2) continue
            const st = []
            for (let x = e; x; x = x.parentElement) {
              // The chosen option gets its color from a highlight that slides behind it.
              const slide = x.matches('rdev-segment > [aria-pressed=true]') ? getComputedStyle(x.parentElement.querySelector('.segment-pill'))
                : x.matches('rdev-magnet > :has(:checked)') ? getComputedStyle(x, '::before') : null
              if (slide) {
                const color = rgb(slide.backgroundColor)
                st.push([...color.slice(0, 3), color[3] * slide.opacity])
              }
              st.push(rgb(getComputedStyle(x).backgroundColor))
            }
            let bg = [11, 18, 32, 1]
            for (const s of st.reverse()) if (s[3]) bg = over(s, bg)
            const fg = over(rgb(cs.color), bg)
            const a = L(fg),
              z = L(bg),
              k = (Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05)
            const px = parseFloat(cs.fontSize),
              need = px >= 24 || (px >= 18.66 && +cs.fontWeight >= 700) ? 3 : 4.5
            count++
            min = Math.min(min, k)
            if (k < need)
              bad[
                (e.className || e.tagName) +
                  ' ' +
                  t.currentNode.textContent.trim().slice(0, 20) +
                  ' ' +
                  k.toFixed(2)
              ] = 1
          }
          const cut = []
          for (const e of document.querySelectorAll('h1,h2,h3,p,button,a,label,td,th')) {
            if (e.closest('.tile-stage,.stage,.kind-live,pre,.visually-hidden,.sr-only,.fan-hero')) continue
            const c = getComputedStyle(e)
            if (
              e.getClientRects().length &&
              c.overflow === 'hidden' &&
              (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 3)
            )
              cut.push((e.className || e.tagName) + ' ' + e.textContent.trim().slice(0, 25))
          }
          return {
            over: document.documentElement.scrollWidth - innerWidth,
            count,
            min: +min.toFixed(2),
            bad: Object.keys(bad).slice(0, 10),
            cut: cut.slice(0, 6),
          }
        })

        expect(r.count).toBeGreaterThan(0)
        expect(r.bad).toEqual([])
        expect(r.cut).toEqual([])
        expect(r.over).toBeLessThanOrEqual(0)
      })
    }
  })
}
test('gallery widths', async ({ page }) => {
  await go(page, '/gallery/')
  for (const width of [
    320, 360, 390, 480, 560, 621, 680, 701, 720, 740, 768, 820, 900, 1000, 1100, 1280, 1440,
  ]) {
    await page.setViewportSize({ width, height: 700 })
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: String(width) })
      .toBeLessThanOrEqual(width)
  }
})
