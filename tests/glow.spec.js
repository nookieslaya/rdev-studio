import { check, test, expect, go } from './helpers.js'

test.use({ viewport: { width: 900, height: 800 } })
test.beforeEach(async ({ page: p }) => {
  await p.addInitScript(() => {
    window.frames_ = 0
    const r = (window.nativeFrame = requestAnimationFrame.bind(window))
    window.requestAnimationFrame = (f) =>
      r((t) => {
        frames_++
        f(t)
      })
  })
  await go(p, '/gallery/')
  await p.evaluate(() => {
    document.body.innerHTML = `<style>.c{display:block;height:120px;padding:10px;border:1px solid #333;border-radius:14px 4px}.c:hover{transform:translateY(-8px);transition:transform .3s}</style><div style="height:300px"></div><rdev-glow id=g style="width:700px;margin:0 100px;grid-template-columns:repeat(3,1fr);--glow-color:rgb(255, 0, 0);--glow-size:10rem"><a class=c href="#a">One<button id=btn>x</button></a><div class=c style="--glow-color:rgb(0, 0, 255)">Two</div><div class=c>Three</div></rdev-glow><div style="height:1500px"></div>`
    window.L = () => document.querySelector('#g').shadowRoot.querySelector('.light')
    window.fit = () => {
      const r = [...L().querySelectorAll('.ring')],
        c = [...document.querySelectorAll('#g>*')]
      return (
        r.length === c.length &&
        r.every((x, i) => {
          const a = x.getBoundingClientRect(),
            d = c[i].getBoundingClientRect()
          return (
            Math.abs(a.x - d.x) +
              Math.abs(a.y - d.y) +
              Math.abs(a.width - d.width) +
              Math.abs(a.height - d.height) <
            1
          )
        })
      )
    }
  })
})
const on = (p) => p.waitForFunction(() => +L().style.opacity === 1),
  off = (p) => p.waitForFunction(() => +L().style.opacity === 0)

test('glow tracks moving cards, focus and reconnect', async ({ page: p }) => {
  const g = await p.locator('#g').boundingBox()
  await p.mouse.move(5, 5)
  await p.mouse.move(450, g.y - 60)
  await on(p)
  check('rings match the cards', await p.evaluate(() => fit()))
  const c = await p.evaluate(() =>
    [...L().querySelectorAll('.ring')].map((r) => [
      getComputedStyle(r).getPropertyValue('--tone'),
      r.style.borderRadius,
      getComputedStyle(r, '::before').backgroundImage.includes('gradient'),
    ]),
  )
  check(
    'own and shared color, radius',
    c[0][0].includes('255, 0, 0') && c[1][0].includes('0, 0, 255') && c[0][1] === '14px 4px' && c[0][2],
    c,
  )
  await p.mouse.move(450, g.y + 60)
  await p.waitForFunction(
    () => new DOMMatrix(getComputedStyle(document.querySelectorAll('#g>*')[1]).transform).m42 <= -7.9,
  )
  await p.waitForFunction(() => fit())
  await p.evaluate(() => {
    const e = document.createElement('div')
    e.className = 'c'
    e.textContent = 'Four'
    document.querySelector('#g').append(e)
    document.querySelector('#g').style.width = '600px'
  })
  await p.waitForFunction(() => L().querySelectorAll('.ring').length === 4 && fit())
  await p.evaluate(() => document.querySelector('#g').lastElementChild.remove())
  await p.waitForFunction(() => L().querySelectorAll('.ring').length === 3 && fit())
  await p.mouse.move(850, 790)
  await off(p)
  // The probe itself must not increment the frame counter.
  await expect
    .poll(() =>
      p.evaluate(async () => {
        const before = frames_
        await new Promise(nativeFrame)
        await new Promise(nativeFrame)
        return frames_ - before
      }),
    )
    .toBe(0)
  await p.evaluate(() => {
    window.k = 0
    btn.onclick = (e) => {
      e.preventDefault()
      k++
    }
  })
  await p.click('#btn')
  check('button inside works', (await p.evaluate(() => k)) === 1)
  await p.mouse.move(850, 790)
  await off(p)
  await p.evaluate(() => {
    btn.tabIndex = -1
    document.querySelector('#g>a').tabIndex = -1
    document.querySelectorAll('#g>*')[1].tabIndex = 0
    g.insertAdjacentHTML('beforebegin', '<input id=pre>')
  })
  await p.focus('#pre')
  await p.keyboard.press('Tab')
  const fv = await p.evaluate(() => document.activeElement === document.querySelectorAll('#g>*')[1])
  if (fv) await on(p)
  check('keyboard focus lights the card', fv)
  await p.evaluate(() => document.activeElement.blur())
  await off(p)
  await p.mouse.move(300, g.y + 40)
  await on(p)
  await p.evaluate(() => {
    const e = document.querySelector('#g')
    window.kept = e
    e.remove()
  })
  await p.mouse.move(5, 790)
  const ringless = await p.evaluate(
    () =>
      kept.shadowRoot.querySelectorAll('.ring').length === 0 &&
      +kept.shadowRoot.querySelector('.light').style.opacity === 0,
  )
  await p.evaluate(() => document.body.insertBefore(kept, document.body.lastElementChild))
  await p.mouse.move(300, g.y + 40)
  await on(p)
  check('works after being moved', ringless && (await p.evaluate(() => fit())))
  await p.evaluate(() => scrollTo(0, 90))
  await p.waitForFunction(() => scrollY === 90 && fit())
})
test.describe('reduced', () => {
  test.use({ reducedMotion: 'reduce' })
  test('no trailing', async ({ page: p }) => {
    const g = await p.locator('#g').boundingBox()
    await p.mouse.move(300, g.y + 40)
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
    check('reduced motion: no trailing', (await p.evaluate(() => +L().style.opacity)) === 1)
  })
})
test.describe('touch', () => {
  test.use({ hasTouch: true })
  test('touch fades', async ({ page: p }) => {
    const g = await p.locator('#g').boundingBox()
    await p.evaluate((y) => {
      const e = document.querySelector('#g>div'),
        s = (t) =>
          e.dispatchEvent(
            new PointerEvent(t, {
              pointerType: 'touch',
              clientX: 450,
              clientY: y,
              bubbles: true,
              composed: true,
            }),
          )
      window.s = s
      s('pointerdown')
    }, g.y + 40)
    await on(p)
    await p.evaluate(() => s('pointerup'))
    await off(p)
  })
})
