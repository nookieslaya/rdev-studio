import { test, expect, go } from './helpers.js'

async function open(page, name) {
  await go(page, '/effects/' + name + '/')
  const host = page.locator('.stage rdev-' + name).first()
  await host.evaluate((el) => {
    const parent = el.parentNode,
      next = el.nextSibling
    el.remove()
    parent.insertBefore(el, next)
  })
  await expect(host).toBeVisible()
  return host
}

test('Dock keeps mixed icons centered and lets page CSS win', async ({ page }) => {
  await open(page, 'dock')
  await page.evaluate(() => {
    const box = document.createElement('div')
    box.id = 'plain'
    box.style.cssText = 'position:fixed;inset:0;display:grid;place-items:center;z-index:999'
    document.body.append(box)
    box.attachShadow({ mode: 'open' }).innerHTML = `
      <style>.own{background:blue}</style>
      <rdev-dock style="--dock-item:rgb(1,2,3)">
        <a href="#first"><svg viewBox="0 0 24 24"></svg></a>
        <button><svg width="90" height="90" viewBox="0 0 24 24"></svg></button>
        <button><img src="/photos/fox.webp" alt=""></button>
        <a href="#wide"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='20'/%3E" alt=""></a>
        <button style="--dock-item:red">A</button>
        <img src="/photos/fox.webp" alt="Fox"><hr><button class="own">B</button>
      </rdev-dock>`
  })
  const dock = page.locator('#plain rdev-dock')
  await dock.evaluate((el) => Promise.all([...el.querySelectorAll('img')].map((img) => img.decode())))
  await expect
    .poll(() =>
      dock.evaluate((el) =>
        [...el.children]
          .filter((e) => e.localName !== 'hr')
          .every((e) => {
            const rect = e.getBoundingClientRect()
            if (Math.abs(rect.width - 44) > 0.6 || Math.abs(rect.height - 44) > 0.6) return false
            const icon = e.firstElementChild
            if (!icon) return true
            const r = icon.getBoundingClientRect()
            return (
              Math.abs(r.width - 26.4) < 0.6 &&
              Math.abs(r.height - r.width) < 0.6 &&
              Math.abs(r.left + r.right - rect.left - rect.right) < 1 &&
              Math.abs(r.top + r.bottom - rect.top - rect.bottom) < 1 &&
              (icon.localName !== 'img' || getComputedStyle(icon).objectFit === 'contain')
            )
          }),
      ),
    )
    .toBe(true)
  const first = dock.locator('a').first()
  await expect(first).toHaveCSS('background-color', 'rgb(1, 2, 3)')
  await expect(dock.getByText('A', { exact: true })).toHaveCSS('background-color', 'rgb(255, 0, 0)')
  await expect(dock.locator('.own')).toHaveCSS('background-color', 'rgb(0, 0, 255)')
  for (const value of ['linear-gradient(red, blue)', 'url("/photos/fox.webp")', 'none']) {
    await dock.evaluate((el, v) => el.style.setProperty('--dock-item', v), value)
    await expect(first).toHaveCSS('background-image', new RegExp(value.split('(')[0]))
    await expect(first).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  }
  await first.click()
  await expect(page).toHaveURL(/#first$/)
})

test('Dock expands symmetrically in a falling wave and eases back', async ({ page }) => {
  const dock = await open(page, 'dock')
  const items = dock.locator('button')
  const bar = dock.locator('[part=bar]')
  const initial = await bar.boundingBox()
  const width = async (i) => (await items.nth(i).boundingBox()).width
  const rest = await width(2)
  await items.nth(2).hover()
  await expect.poll(() => width(2)).toBeGreaterThan(rest + 12)
  const grown = await dock.evaluate((el) => {
    const { left, right, height } = el.shadowRoot.querySelector('i').getBoundingClientRect()
    const boxes = [...el.children].map((c) => c.getBoundingClientRect())
    return {
      left,
      right,
      height,
      widths: boxes.map((b) => b.width),
      fits: boxes.every((b, i) => b.left >= (boxes[i - 1]?.right ?? left) - 0.5 && b.right <= right + 0.5),
    }
  })
  expect(grown.fits).toBe(true)
  expect(grown.height).toBeCloseTo(initial.height, 0)
  expect(grown.left + grown.right).toBeCloseTo(2 * initial.x + initial.width, 0)
  expect(grown.left).toBeLessThan(initial.x)
  expect(grown.widths[2]).toBeGreaterThan(grown.widths[1])
  expect(grown.widths[1]).toBeGreaterThan(grown.widths[0])
  expect(grown.widths[0]).toBeGreaterThan(rest)
  const jump = await dock.evaluate(async (el) => {
    const width = () => el.children[2].getBoundingClientRect().width
    const before = width()
    el.dispatchEvent(new PointerEvent('pointerleave'))
    await new Promise(requestAnimationFrame)
    return before - width()
  })
  expect(jump).toBeLessThan((grown.widths[2] - rest) * 0.7)
  await page.mouse.move(0, 0)
  await expect.poll(() => width(2)).toBeCloseTo(rest, 1)
  await dock.evaluate((el) => el.insertAdjacentHTML('beforeend', '<button>New</button>'))
  await items.first().focus()
  await page.keyboard.press('ArrowLeft')
  await expect(items.last()).toBeFocused()
  await expect.poll(() => width(5)).toBeGreaterThan(rest + 5)
  await page.keyboard.press('ArrowRight')
  await expect(items.first()).toBeFocused()
})

test('Dock controls update per-icon and shared example backgrounds', async ({ page }) => {
  const dock = await open(page, 'dock')
  // Colorful is what the page opens with, and what Reset returns to.
  const colorful = page.getByRole('radio', { name: 'Colorful' })
  await expect(colorful).toHaveAttribute('aria-checked', 'true')
  const backgrounds = () =>
    dock.locator('button').evaluateAll((list) => new Set(list.map((icon) => getComputedStyle(icon).backgroundColor)).size)
  expect(await backgrounds()).toBe(5)
  await page.getByRole('radio', { name: 'Ocean' }).click()
  expect(await backgrounds()).toBe(1)
  await page.locator('[data-action=reset]').click()
  await expect(colorful).toHaveAttribute('aria-checked', 'true')
  expect(
    await dock.evaluate(
      (el) => new Set([...el.children].map((e) => getComputedStyle(e).backgroundColor)).size,
    ),
  ).toBe(5)
  const code = page.locator('#settings-example code')
  await expect(code).toContainText('> :nth-child(1) { --dock-item: #')
  await page.getByRole('button', { name: 'No background', exact:true }).click()
  await expect(code).toContainText('--dock-item: none')
  await expect(dock.locator('button').first()).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
})

test('Ticker follows edits and covers the viewport through a wrap', async ({ page }) => {
  const ticker = await open(page, 'ticker')
  await ticker.evaluate((el) => {
    el.setAttribute('boost', '0')
    el.setAttribute('speed', '700')
    el.innerHTML = '<a href="#item" id="item">One</a><input name="field" style="width:60px">'
  })
  const copies = ticker.locator('[slot=copies]')
  await expect(copies.first()).toContainText('One')
  await expect(ticker.getByRole('link')).toHaveCount(1)
  await expect(ticker.locator('[id], input[name]')).toHaveCount(2)
  expect(
    await copies.evaluateAll((list) =>
      list.every((c) => c.inert && c.getAttribute('aria-hidden') === 'true'),
    ),
  ).toBe(true)
  await ticker.evaluate((el) => {
    el.firstChild.firstChild.data = 'Two'
    el.appendChild(document.createElement('strong')).textContent = 'New'
  })
  await expect(copies.first()).toHaveText('TwoNew')
  await ticker.evaluate((el) => {
    const img = new Image()
    img.height = 36
    el.firstChild.append(img)
    img.src = '/photos/fox.webp'
    return img.decode()
  })
  await expect
    .poll(() =>
      copies
        .first()
        .locator('img')
        .evaluate((i) => i.naturalWidth),
    )
    .toBeGreaterThan(0)
  expect(
    await ticker.evaluate(async (el) => {
      const slot = el.shadowRoot.querySelector('slot')
      let last = 0,
        wraps = 0
      while (wraps < 2) {
        await new Promise(requestAnimationFrame)
        const frame = el.getBoundingClientRect(),
          original = slot.getBoundingClientRect()
        if (original.left > last + 1) wraps++
        last = original.left
        let edge = original.right
        for (const copy of el.querySelectorAll('[slot=copies]')) {
          const rect = copy.getBoundingClientRect()
          if (Math.abs(rect.left - edge) > 1 || Math.abs(rect.width - original.width) > 1) return false
          edge = rect.right
        }
        if (original.left > frame.left + 1 || edge < frame.right - 1) return false
      }
      return true
    }),
  ).toBe(true)
})

test('Swell holds word positions and exposes the heading once', async ({ page }) => {
  const el = await open(page, 'swell')
  await expect(el.locator('small')).toHaveText('City after dark')
  await expect(el.locator('div')).toHaveAttribute('aria-hidden', 'true')
  const positions = () =>
    el.locator('span').evaluateAll((words) =>
      words.map((w) => {
        const r = w.getBoundingClientRect()
        return [r.x, r.y, r.width]
      }),
    )
  const before = await positions()
  const glyph = el.locator('b').first()
  await glyph.hover()
  await expect
    .poll(() =>
      glyph.evaluate(
        (b) =>
          parseFloat(getComputedStyle(b).fontWeight) > 400 ||
          new DOMMatrix(getComputedStyle(b).transform).m22 > 1.01,
      ),
    )
    .toBe(true)
  expect(await positions()).toEqual(before)
})

test('Orbit lights the edge nearest the pointer', async ({ page }) => {
  const el = await open(page, 'orbit')
  const box = await el.boundingBox()
  await page.mouse.move(box.x + box.width - 2, box.y + box.height / 2)
  await expect
    .poll(() =>
      el.locator('canvas').evaluate((canvas) => {
        const { width: w, height: h } = canvas
        const data = canvas.getContext('2d').getImageData(w - 4, h * 0.3, 4, h * 0.25).data
        return data.some((v, i) => i % 4 === 3 && v > 90)
      }),
    )
    .toBe(true)
  await el.getByRole('button').click()
  await expect(el.getByRole('button')).toHaveText('Pro selected')
})

for (const name of ['warp', 'contour'])
  test(name + ' lets buttons work and suspends drawing', async ({ page }) => {
    const el = await open(page, name)
    const supported = await el.evaluate((e) => {
      const c = e.shadowRoot.querySelector('canvas')
      const method = e.localName === 'rdev-warp' ? 'clearRect' : 'drawArrays'
      const ctx = c.getContext(method === 'clearRect' ? '2d' : 'webgl')
      e.draws = 0
      if (!ctx || c.classList.contains('still')) return false
      const draw = ctx[method].bind(ctx)
      ctx[method] = (...args) => {
        e.draws++
        draw(...args)
      }
      return true
    })
    await el.getByRole('button').click()
    await expect(el.getByRole('button')).toHaveText(name === 'warp' ? 'Reminder set' : 'Ridge trail · 36 km')
    if (supported) await expect.poll(() => el.evaluate((e) => e.draws)).toBeGreaterThan(1)
    await el.evaluate((e) => (e.style.transform = 'translateY(200vh)'))
    await expect(el).not.toBeInViewport()
    expect(
      await el.evaluate(async (e) => {
        const frame = () => new Promise(requestAnimationFrame)
        await frame()
        const before = e.draws
        await frame()
        await frame()
        return e.draws - before
      }),
    ).toBe(0)
  })

for (const name of ['fluid', 'beams', 'badge', 'arc', 'rotor', 'bubble', 'warp', 'contour', 'dock', 'swell', 'orbit', 'ticker']) {
  test(name + ' responds to live reduced motion and reconnects', async ({ page }) => {
    const el = await open(page, name)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await el.hover()
    await expect
      .poll(() =>
        el.evaluate(async (host) => {
          const frame = () => new Promise(requestAnimationFrame)
          const state = () =>
            host.innerHTML +
            host.shadowRoot.innerHTML +
            (host.shadowRoot.querySelector('canvas')?.toDataURL() ?? '')
          await frame()
          const before = state()
          await frame()
          await frame()
          return state() === before
        }),
      )
      .toBe(true)
    if (name === 'ticker') await expect(el.locator('[slot=copies]')).toHaveCount(0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    if (name === 'ticker') await expect(el.locator('[slot=copies]').first()).toBeAttached()
  })
}

test('Contour falls back without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl' ? null : get.call(this, type, ...args)
    }
  })
  const el = await open(page, 'contour')
  await expect(el.locator('canvas')).toHaveCSS('background-image', /repeating-radial-gradient/)
  await el.getByRole('button').click()
  await expect(el.getByRole('button')).toHaveText('Ridge trail · 36 km')
})

test('Contour restores its canvas after losing a context', async ({ page }) => {
  const canvas = (await open(page, 'contour')).locator('canvas')
  const supported = await canvas.evaluate((c) => {
    const gl = c.getContext('webgl')
    const extension = gl?.getExtension('WEBGL_lose_context')
    if (!extension || c.classList.contains('still')) return false
    c.restore = () => extension.restoreContext()
    extension.loseContext()
    return true
  })
  test.skip(!supported, 'WebGL context loss is unavailable')
  await expect(canvas).toHaveClass('still')
  await canvas.evaluate((c) => c.restore())
  await expect(canvas).not.toHaveClass('still')
  await expect
    .poll(() =>
      canvas.evaluate((c) => {
        const gl = c.getContext('webgl')
        return !!gl.getParameter(gl.CURRENT_PROGRAM)
      }),
    )
    .toBe(true)
})

for (const name of ['fluid', 'beams', 'badge', 'arc', 'rotor', 'bubble', 'contour', 'warp', 'swell', 'ticker', 'dock', 'orbit']) {
  test(name + ' scene fits phone, tablet and desktop stages', async ({ page }) => {
    await go(page, '/effects/' + name + '/')
    for (const width of [360, 820, 1440]) {
      await page.setViewportSize({ width, height: 800 })
      await expect
        .poll(() =>
          page.locator('.stage').evaluate((stage) => {
            const box = stage.getBoundingClientRect()
            const scene = stage.querySelector('.scene').getBoundingClientRect()
            return (
              document.documentElement.scrollWidth <= innerWidth &&
              scene.left >= box.left - 1 &&
              scene.right <= box.right + 1 &&
              scene.top >= box.top - 1 &&
              scene.bottom <= box.bottom + 1
            )
          }),
        )
        .toBe(true)
    }
  })
}
