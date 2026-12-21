import { test, expect, go } from './helpers.js'
import { properties } from '../site/props.js'

async function open(page, name) {
  await go(page, '/effects/' + name + '/')
  const host = page.locator('.stage rdev-' + name)
  await page.evaluate((tag) => customElements.whenDefined(tag).then(() => true), 'rdev-' + name)
  await expect(host).toBeVisible()
  return host
}

const names = ['sideways', 'sidebar', 'bento', 'chapters', 'expand', 'curtain', 'squish']
for (const name of names)
  test(name + ' settings and reconnection', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 840 })
    const host = await open(page, name)
    for (const [key, , type, fallback] of properties[name]) {
      const input = page.locator('.settings [name="' + key + '"]')
      if (type === 'attribute present') await expect(input).not.toBeChecked()
      // A color that follows the text, like currentColor, starts at the preset value.
      else if (type !== 'color' || fallback.startsWith('#')) await expect(input).toHaveValue(fallback.replace(/(px|ms)$/, ''))
      const expected = await input.evaluate((control) => {
        if (control.type === 'checkbox') control.checked = true
        else if (control.type === 'range') control.value = control.value === control.max ? control.min : control.max
        else if (control.type === 'color') control.value = '#8790ee'
        else control.value = control.tagName === 'SELECT' ? 'wipe' : 'Explore'
        control.dispatchEvent(new Event('input', { bubbles: true }))
        return control.type === 'checkbox' ? '' : control.value
      })
      if (key.startsWith('--')) {
        const unit = fallback.match(/(px|ms)$/)?.[0] ?? ''
        expect(await host.evaluate((el, k) => el.style.getPropertyValue(k), key)).toBe(expected + unit)
      } else await expect(host).toHaveAttribute(key, expected)
    }
    expect(
      await host.evaluate((el) => {
        const count = el.querySelectorAll('*').length
        const parent = el.parentNode,
          next = el.nextSibling
        el.remove()
        parent.insertBefore(el, next)
        return el.querySelectorAll('*').length === count && document.documentElement.scrollWidth <= innerWidth
      }),
    ).toBe(true)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect.poll(() => host.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0)
  })

test('Sideways follows focus and resizing in both directions', async ({ page }) => {
  const host = await open(page, 'sideways')
  await expect(host).toHaveAttribute('pinned', '')
  for (const dir of ['ltr', 'rtl']) {
    await host.evaluate((el, dir) => {
      el.dir = dir
      el.parentElement.scrollTop = 0
      el.append(el.firstElementChild.cloneNode(true))
    }, dir)
    const link = host.locator('a').last()
    await link.focus()
    await expect(link).toBeInViewport()
    await expect.poll(() => host.evaluate((el) => el.parentElement.scrollTop)).toBeGreaterThan(0)
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(host).not.toHaveAttribute('pinned', '')
  await expect.poll(() => host.evaluate((el) => getComputedStyle(el.shadowRoot.firstChild).overflowX)).toBe('auto')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(host).toHaveAttribute('pinned', '')
  await page.setViewportSize({ width: 390, height: 840 })
  await expect(host).not.toHaveAttribute('pinned', '')
})

test('Sidebar generates controls, follows the app and restores focus', async ({ page }) => {
  const host = await open(page, 'sidebar')
  await host.evaluate((el) => {
    el.innerHTML =
      '<nav><a aria-current="page" href="#one">One</a><a href="#two">Two</a></nav><section id="two">Page</section>'
    el.addEventListener('change', (e) => (el.dataset.fold = String(e.detail.rail)))
  })
  const toggle = host.locator('nav button')
  await toggle.press('Enter')
  await expect(host).toHaveAttribute('rail', '')
  await expect(host).toHaveAttribute('data-fold', 'true')
  await toggle.press('Space')
  const marker = host.locator('nav i')
  const before = await marker.evaluate((el) => el.style.transform)
  await host.evaluate((el) => {
    el.querySelector('a').removeAttribute('aria-current')
    el.querySelector('a:last-child').setAttribute('aria-current', 'page')
  })
  await expect.poll(() => marker.evaluate((el) => el.style.transform)).not.toBe(before)
  await host.locator('a').last().click()
  await expect(page).toHaveURL(/#two$/)
  await page.setViewportSize({ width: 390, height: 840 })
  const opener = host.locator(':scope > button')
  await opener.click()
  await expect(host.locator('dialog')).toBeVisible()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.keyboard.press('Escape')
  await expect(opener).toBeFocused()
  await opener.click()
  await toggle.click()
  await expect(opener).toBeFocused()
})

test('Bento handles rapid changes, missing controls and dialog Escape', async ({ page }) => {
  const host = await open(page, 'bento')
  await host.evaluate((el) => {
    el.addEventListener('change', (e) => (el.dataset.index = e.detail.index))
    const buttons = el.querySelectorAll('button')
    for (const i of [1, 2, 0, 1]) buttons[i].click()
  })
  await expect(host).toHaveAttribute('data-index', '1')
  await expect(host.locator('[grown]')).toContainText('Fern')
  await page.evaluate(() => document.body.appendChild(document.createElement('dialog')).showModal())
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  await expect(host).toHaveJSProperty('open', 1)
  await page.keyboard.press('Escape')
  await expect(host).toHaveJSProperty('open', -1)
  await host.evaluate((el) => {
    el.append(document.createElement('article'))
    el.open = 2
    document.activeElement.blur()
  })
  await page.keyboard.press('Escape')
  await expect(host).toHaveJSProperty('open', 2)
  await host.locator('button').nth(2).focus()
  await page.keyboard.press('Escape')
  await expect(host.locator('[grown]')).toHaveCount(0)
  await host.evaluate((el) => el.setAttribute('open', '2.1'))
  await expect(host).toHaveJSProperty('open', -1)
})

for (const name of ['sideways', 'chapters', 'expand', 'curtain'])
  for (const box of [true, false]) {
    test(name + ' scrolls with ' + (box ? 'a box' : 'the window'), async ({ page }) => {
      let host = await open(page, name)
      if (!box)
        await host.evaluate((el) => {
          document.body.replaceChildren(el)
          document.documentElement.style.overflow = 'visible'
          document.body.style.cssText = 'display:block;margin:0;overflow:visible;--stage-height:100vh'
          if (el.matches('rdev-sideways'))
            for (const panel of el.children) {
              panel.style.cssText = 'width:65vw;height:60vh;overflow:hidden'
              panel.querySelector('img').style.width = '100%'
            }
          if (el.matches('rdev-chapters')) el.querySelectorAll('article').forEach((p) => (p.style.minWidth = '0'))
          if (el.matches('rdev-curtain')) el.firstElementChild.style.height = '150vh'
        })
      if (!box) host = page.locator('rdev-' + name)
      const state = () =>
        host.evaluate((el) => {
          if (el.shadowRoot) return el.shadowRoot.querySelector('slot').parentNode.style.transform
          if (el.matches('rdev-expand')) return el.querySelector('img').style.clipPath
          if (el.matches('rdev-chapters'))
            return el.querySelector('[data-chapter-stage]').children[1].style.maskImage
          return el.lastElementChild.style.transform
        })
      await expect.poll(state).toBeTruthy()
      const before = await state()
      // Scroll again on every try: under load the first scroll can come before the element listens.
      const scrolled = async () => {
        await host.evaluate(
          (el, box) => (box ? el.parentNode : window).scrollTo({ top: el.offsetHeight, behavior: 'instant' }),
          box,
        )
        return state()
      }
      await expect.poll(scrolled).not.toBe(before)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      if (name === 'expand') await expect(host.locator('article')).not.toHaveAttribute('inert', '')
      if (name === 'chapters') await expect(host.locator('article img').first()).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    })
  }

test('Tall content stays reachable in low previews and author styles survive removal', async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 350 })
  const expand = await open(page, 'expand')
  await expand.evaluate((el) => (el.querySelector('article').style.height = '700px'))
  await expect(expand).not.toHaveAttribute('data-expand', '')
  await expect(expand.locator('article')).not.toHaveAttribute('inert', '')
  const curtain = await open(page, 'curtain')
  await curtain.evaluate((el) => {
    el.lastElementChild.style.height = '900px'
    el.lastElementChild.querySelector('a:last-child').focus()
  })
  await expect(curtain.locator('footer a').last()).toBeInViewport()
  expect(
    await curtain.evaluate((el) => {
      el.remove()
      return el.lastElementChild.style.cssText
    }),
  ).toBe('height: 900px;')
})

test('The seven examples keep their content without JavaScript', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.setContent(`
    <rdev-sideways><figure>Glacier</figure></rdev-sideways>
    <rdev-sidebar><nav><a href="/">Shop</a></nav><main>Page</main></rdev-sidebar>
    <rdev-bento><article><button>Ravi</button><p>Tiger</p></article></rdev-bento>
    <rdev-chapters><article>Breakfast</article></rdev-chapters>
    <rdev-expand><div><article>Valley</article></div></rdev-expand>
    <rdev-curtain><section>Work</section><footer>Contact</footer></rdev-curtain>
    <rdev-squish><p>Play</p></rdev-squish>`)
  for (const name of names) await expect(page.locator('rdev-' + name + ' > *').last()).toBeVisible()
  await expect(page.getByText('Tiger')).toBeVisible()
  await page.close()
})

test('Squish displaces dye, refills, avoids text, rests and restores WebGL', async ({ page }) => {
  test.setTimeout(60000)
  let host = await open(page, 'squish')
  const supported = await host.evaluate((el) => {
    if (!document.createElement('canvas').getContext('webgl2')) return false
    // Read the default framebuffer before the browser discards it.
    const proto = WebGL2RenderingContext.prototype
    const draw = proto.drawArrays
    window.samples = []
    proto.drawArrays = function (...args) {
      draw.apply(this, args)
      if (this.canvas.parentNode !== el) return
      const w = this.drawingBufferWidth,
        h = this.drawingBufferHeight
      const dye = (x, y) => {
        const bytes = new Uint8Array(20 * 20 * 4)
        this.readPixels(
          Math.round(x * w) - 10,
          Math.round((1 - y) * h) - 10,
          20,
          20,
          this.RGBA,
          this.UNSIGNED_BYTE,
          bytes,
        )
        let count = 0
        for (let i = 0; i < bytes.length; i += 4) if (bytes[i + 1] < 150) count++
        return count
      }
      window.samples.push([dye(0.72, 0.42), dye(0.2, 0.5)])
    }
    el.remove()
    el.innerHTML =
      '<span data-squish-avoid style="position:absolute;left:100px;top:200px;width:120px;height:100px">Keep clear</span>'
    el.style.cssText = 'width:800px;height:500px;min-height:0;padding:0;position:relative'
    el.setAttribute('still', '')
    document.body.replaceChildren(el)
    return true
  })
  test.skip(!supported, 'WebGL2 unavailable')
  host = page.locator('rdev-squish')
  const latest = () => page.evaluate(() => window.samples.at(-1)?.[0] ?? 0)
  await expect.poll(latest, { timeout: 10000 }).toBeGreaterThan(100)
  await host.evaluate((el) => el.style.setProperty('--squish-a', '#602090'))
  await expect.poll(() => page.evaluate(() => window.samples.length)).toBeGreaterThan(1)
  await host.evaluate((el) => el.press(0.72, 0.42))
  await expect.poll(() => page.evaluate(() => window.samples.some(([d]) => d < 10))).toBe(true)
  await expect.poll(latest, { timeout: 25000 }).toBeGreaterThan(80)
  expect(await page.evaluate(() => window.samples.every(([, under]) => under === 0))).toBe(true)
  const resting = () =>
    page.evaluate(async () => {
      const n = window.samples.length
      for (let i = 0; i < 6; i++) await new Promise(requestAnimationFrame)
      return n === window.samples.length
    })
  await expect.poll(resting, { timeout: 15000 }).toBe(true)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(resting).toBe(true)
  await host.evaluate(async (el) => {
    const canvas = el.querySelector('canvas')
    const ext = canvas.getContext('webgl2').getExtension('WEBGL_lose_context')
    if (!ext) return
    const once = (name) =>
      new Promise((resolve) => canvas.addEventListener(name, () => requestAnimationFrame(resolve), { once: true }))
    const lost = once('webglcontextlost')
    ext.loseContext()
    await lost
    const restored = once('webglcontextrestored')
    ext.restoreContext()
    await restored
  })
  await expect(host.locator('canvas')).toBeVisible()
})

test('Squish keeps selectable text, interactive links and a CSS fallback', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : get.call(this, type, ...args)
    }
  })
  const host = await open(page, 'squish')
  await expect(host).not.toHaveCSS('background-image', 'none')
  await host.locator('p').dblclick()
  expect(await page.evaluate(() => getSelection().toString().trim())).toBeTruthy()
  await host.getByText('Build a bag').click()
  await expect(page).toHaveURL(/#recipe$/)
  await host.getByText('Lime').click()
  expect(await host.evaluate((el) => getComputedStyle(el).getPropertyValue('--squish-a').trim())).toBe('#128778')
})

test.describe('touch', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  test('Drawer closes on swipe and returns focus', async ({ page }) => {
    const host = await open(page, 'sidebar')
    const opener = host.locator(':scope > button')
    await opener.tap()
    const drawer = host.locator('dialog')
    await expect(drawer).toBeVisible()
    await drawer.evaluate((el) => {
      for (const [type, clientX] of [
        ['touchstart', 170],
        ['touchend', 20],
      ]) {
        const e = new Event(type)
        Object.assign(e, { touches: [{ clientX, clientY: 100 }], changedTouches: [{ clientX, clientY: 100 }] })
        el.dispatchEvent(e)
      }
    })
    await expect(opener).toBeFocused()
  })
  test('Vertical touch scroll passes through Squish', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'CDP touch input')
    const host = await open(page, 'squish')
    await host.evaluate((el) => {
      document.body.replaceChildren(el)
      el.style.cssText = 'height:180vh;display:block'
    })
    const client = await page.context().newCDPSession(page)
    for (const y of [600, 510, 420, 330, 240, 0]) {
      await client.send('Input.dispatchTouchEvent', {
        type: y === 600 ? 'touchStart' : y ? 'touchMove' : 'touchEnd',
        touchPoints: y ? [{ x: 310, y }] : [],
      })
    }
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)
  })
})
