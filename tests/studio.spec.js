import { check, test, expect, go, clipboard } from './helpers.js'

async function open(p) {
  await p.addInitScript(() => {
    const g = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (k, o) {
      return g.call(this, k, k === 'webgl' ? { ...o, preserveDrawingBuffer: true } : o)
    }
  })
  await go(p)
  await p.evaluate(() => {
    window.V = () => [...document.querySelectorAll('.studio input[type=range]')].map((i) => i.value).join()
    window.A = () => {
      const f = document.querySelector('.studio rdev-flow')
      return [...document.querySelectorAll('.studio input[type=range]')]
        .map((i) => f.getAttribute(i.name))
        .join()
    }
    window.C = () =>
      [...document.querySelectorAll('.studio .is-setting .code-number')]
        .slice(0, 5)
        .map((i) => i.textContent.replaceAll('"', ''))
        .join()
    window.P = () => document.querySelector('.studio rdev-autoplay').shadowRoot.querySelector('div')
    window.lit = () => {
      const c = document.querySelector('.studio rdev-flow').shadowRoot.querySelector('canvas'),
        x = document.createElement('canvas')
      x.width = 200
      x.height = 120
      const q = x.getContext('2d')
      q.drawImage(c, 0, 0, 200, 120)
      let s = 0
      for (const v of q.getImageData(0, 0, 200, 120).data) s += v
      return s
    }
    document.querySelector('.studio').scrollIntoView({ block: 'start' })
  })
}
test('autoplay, manual drag, keyboard and colors', async ({ page: p }) => {
  await open(p)
  await p.waitForFunction(() => !P().hidden)
  await p.waitForFunction(() => P().classList.contains('pressed'))
  const gap = await p.evaluate(
    () =>
      new Promise((r) => {
        let worst = 0
        const base = V()
        ;(function f() {
          const i = document.querySelector('.studio input'),
            b = i.getBoundingClientRect(),
            m = P().getBoundingClientRect(),
            x = b.left + 6 + ((b.width - 12) * (i.value - i.min)) / (i.max - i.min)
          if (P().classList.contains('pressed') && V() !== base)
            worst = Math.max(worst, Math.abs(m.left + 2 - x), Math.abs(m.top + 2 - b.top - b.height / 2))
          if (V() !== base && !P().classList.contains('pressed')) return r(worst)
          requestAnimationFrame(f)
        })()
      }),
  )
  check('drawn pointer holds the thumb', gap < 4, gap)
  check(
    'flow, sliders and code agree',
    await p.evaluate(() => V() === A() && V() === C()),
    await p.evaluate(() => [V(), A(), C()]),
  )
  const r = await p.locator('.studio input').nth(1).boundingBox()
  await p.mouse.move(r.x + 20, r.y + r.height / 2)
  await p.waitForFunction(() => P().hidden)
  const v = await p.evaluate(() => V())
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  check('a real pointer takes over', v === (await p.evaluate(() => V())))
  await p.mouse.down()
  await p.mouse.move(r.x + r.width * 0.9, r.y + r.height / 2, { steps: 6 })
  await p.mouse.up()
  check(
    'manual drag updates all',
    await p.evaluate(
      () => V() === A() && V() === C() && +document.querySelectorAll('.studio input')[1].value > 0.8,
    ),
  )
  await p.mouse.move(40, 500)
  await p.evaluate(() => document.activeElement.blur())
  const t0 = Date.now()
  await p.waitForFunction(() => !P().hidden)
  const back = Date.now() - t0
  check('resumes after a pause', back > 3000 && back < 6000, back)
  await p.locator('.studio input').nth(2).focus()
  await p.waitForFunction(() => P().hidden)
  const a = await p.evaluate(() => V())
  await p.keyboard.press('ArrowRight')
  check(
    'keyboard works',
    a !== (await p.evaluate(() => V())) && (await p.evaluate(() => V() === A() && P().hidden)),
  )
  await p.evaluate(() => document.activeElement.blur())
  check(
    'colors change ribbon and code',
    await p.evaluate(() => {
      const i = document.querySelector('.studio input[name="--flow-to"]')
      i.value = '#00ff88'
      i.dispatchEvent(new Event('input', { bubbles: true }))
      const c = document.querySelector('.studio code').textContent
      return (
        document.querySelector('.studio rdev-flow').style.getPropertyValue('--flow-to') === '#00ff88' &&
        c.includes('style="--flow-from: #ff7a4d;') &&
        c.includes('--flow-to: #00ff88"')
      )
    }),
  )
  check(
    'example page is not focusable',
    await p.evaluate(
      () => !document.querySelector('.studio rdev-flow').querySelector('a,button,input,[tabindex]'),
    ),
  )
})
test('copy current flow', async ({ page: p }) => {
  await open(p)
  await clipboard(p)
  await p.click('.studio .copy-example')
  await p.waitForFunction(() => window.copied)
  check(
    'copy gives current code',
    await p.evaluate(
      () =>
        copied.includes(`twist="${document.querySelector('.studio input').value}"`) &&
        copied.endsWith('</rdev-flow>'),
    ),
  )
})
for (const reduced of [true, false]) {
  test(reduced ? 'still ribbon reacts to input' : 'ribbon recovers and animates', async ({ page: p }) => {
    if (reduced) await p.emulateMedia({ reducedMotion: 'reduce' })
    await open(p)
    test.skip(!(await p.evaluate(() => !!document.createElement('canvas').getContext('webgl'))), 'No WebGL')
    await p.waitForFunction(() => lit() > 50000)
    check(
      'no fallback',
      !(await p.evaluate(() =>
        document.querySelector('.studio rdev-flow').shadowRoot.querySelector('.fallback'),
      )),
    )

    const pixels = () => p.evaluate(() => lit())
    if (reduced) {
      const initial = await pixels()
      const values = await p.evaluate(() => V())
      await p.evaluate(async () => {
        for (let i = 0; i < 20; i++) await new Promise(requestAnimationFrame)
      })
      expect(await pixels()).toBe(initial)
      expect(await p.evaluate(() => P().hidden)).toBe(true)
      expect(await p.evaluate(() => V())).toBe(values)
      await p.locator('.studio input[type=range]').nth(2).fill('0.9')
      await expect.poll(pixels).not.toBe(initial)
      return
    }
    check(
      'context loss recovers',
      await p.evaluate(async () => {
        const c = document.querySelector('.studio rdev-flow').shadowRoot.querySelector('canvas'),
          x = c.getContext('webgl').getExtension('WEBGL_lose_context')
        if (!x) return true
        const on = (n) =>
          new Promise((r) => c.addEventListener(n, () => requestAnimationFrame(r), { once: true }))
        let e = on('webglcontextlost')
        x.loseContext()
        await e
        e = on('webglcontextrestored')
        x.restoreContext()
        await e
        await new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))),
        )
        return true
      }),
    )

    await expect.poll(pixels).toBeGreaterThan(50000)
    await p.locator('.studio rdev-flow').evaluate(async (flow) => {
      const parent = flow.parentNode,
        next = flow.nextSibling
      flow.remove()
      await new Promise(requestAnimationFrame)
      parent.insertBefore(flow, next)
    })
    await expect.poll(pixels).toBeGreaterThan(50000)
    const first = await pixels()
    await expect.poll(pixels).not.toBe(first)
  })
}
test('studio text stays clear of controls', async ({ page: p }) => {
  for (const x of [360, 768, 1000, 1180]) {
    await p.setViewportSize({ width: x, height: 900 })
    await go(p)
    const o = await p.evaluate(() => {
      const h = document.querySelector('.harbor h3').getBoundingClientRect(),
        z = document.querySelector('.harbor b').getBoundingClientRect(),
        a = document.querySelector('.studio rdev-autoplay').getBoundingClientRect()
      const hit = (q) => q.right > a.left && q.bottom > a.top && q.left < a.right && q.top < a.bottom
      return [document.documentElement.scrollWidth, hit(h), hit(z)]
    })
    check('layout at ' + x, o[0] <= x && !o[1] && !o[2], o)
  }
})
