import { test, expect, go } from './helpers.js'

async function open(page, name) {
  await go(page, '/effects/' + name + '/')
  const host = page.locator('.stage rdev-' + name)
  await host.scrollIntoViewIfNeeded()
  await expect(host).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  return host
}

async function drag(page, item, dx) {
  const box = await item.boundingBox()
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + dx, y, { steps: 6 })
}

test('Badge flips one face at a time and the strap settles after dragging', async ({ page }) => {
  test.setTimeout(60000)
  const host = await open(page, 'badge')
  const card = host.locator('[part=card]')
  const faces = host.locator('article')
  const side = () => faces.evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n).visibility))
  const settled = () =>
    card.evaluate((el) => {
      const m = new DOMMatrix(getComputedStyle(el).transform)
      return !!el.style.transform && m.m41 === 0 && m.m42 === 0 && Math.abs(m.m11) === 1
    })
  await expect.poll(settled, { timeout: 20000 }).toBe(true)
  await expect.poll(side).toEqual(['visible', 'hidden'])
  await card.click()
  await expect.poll(side).toEqual(['hidden', 'visible'])
  await card.press('Enter')
  await expect.poll(side).toEqual(['visible', 'hidden'])
  await page.setViewportSize({ width: 360, height: 800 })
  await host.scrollIntoViewIfNeeded()
  await expect.poll(settled, { timeout: 20000 }).toBe(true)
  const start = await card.boundingBox()
  const heading = await page.locator('.conf').boundingBox()
  expect(heading.y).toBeGreaterThanOrEqual(start.y + start.height)
  await drag(page, card, 40)
  // The card tilts while it follows, so its outer edge says little about the way it went.
  const moved = () => card.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41)
  await expect.poll(moved).toBeGreaterThan(10)
  const frame = await page.locator('.scene.badge').boundingBox()
  const dragged = await card.boundingBox()
  expect(dragged.x + dragged.width).toBeLessThanOrEqual(frame.x + frame.width + 1)
  await page.mouse.up()
  await expect.poll(settled, { timeout: 20000 }).toBe(true)
  expect((await card.boundingBox()).x).toBeCloseTo(start.x, 0)
  expect(
    await card.evaluate(async (el) => {
      const changes = []
      const observer = new MutationObserver((records) => changes.push(...records))
      observer.observe(el, { attributes: true })
      await new Promise(requestAnimationFrame)
      await new Promise(requestAnimationFrame)
      observer.disconnect()
      return changes.length
    }),
  ).toBe(0)
})

for (const count of [3, 4, 12]) {
  test('Arc centers and wraps ' + count + ' links during edits', async ({ page }) => {
    const host = await open(page, 'arc')
    await host.evaluate((el, count) => {
      el.replaceChildren(
        ...Array.from({ length: count }, (_, i) => {
          const link = document.createElement('a')
          link.href = '#slide-' + i
          link.textContent = 'Photo ' + i
          link.style.cssText = 'width:150px;height:110px;rotate:4deg;z-index:7'
          return link
        }),
      )
    }, count)
    const links = host.locator('a')
    const offset = (i) => links.nth(i).evaluate((el) => parseFloat(el.style.translate))
    await expect.poll(() => offset(0)).toBe(0)
    const positions = await links.evaluateAll((items) => items.map((el) => parseFloat(el.style.translate)))
    expect(Math.min(...positions)).toBeLessThan(0)
    expect(Math.max(...positions)).toBeGreaterThan(0)
    await links.first().click()
    await expect(page).toHaveURL(/#slide-0$/)
    await links.first().press('ArrowRight')
    await expect.poll(() => offset(1)).toBe(0)
    await drag(page, links.nth(1), -55)
    await expect.poll(() => offset(1)).toBeLessThan(-40)
    const removed = await links.last().elementHandle()
    await host.evaluate((el) => {
      el.lastElementChild.remove()
      el.append(el.firstElementChild.cloneNode(true))
    })
    await expect
      .poll(() => removed.evaluate((el) => [el.style.rotate, el.style.zIndex, el.style.translate]))
      .toEqual(['4deg', '7', ''])
    await page.mouse.up()
    await expect
      .poll(() => links.evaluateAll((items) => items.some((el) => parseFloat(el.style.translate) === 0)))
      .toBe(true)
    expect(
      await host.evaluate((el) => {
        el.remove()
        return el.firstElementChild.style.rotate
      }),
    ).toBe('4deg')
  })
}

test('Rotor exposes one sentence and interpolates width without clipping', async ({ page }) => {
  const host = await open(page, 'rotor')
  await host.hover()
  await host.evaluate((el) => {
    el.textContent = 'play\nphotography'
  })
  await expect(page.locator('.scene h3')).toHaveAccessibleName('We build sites that play')
  const sizes = await host.evaluate(async (el) => {
    const view = el.shadowRoot.querySelector('div')
    const measure = () => [el.offsetWidth, el.offsetHeight]
    const values = [measure()]
    el.next()
    while (view.style.width !== 'auto') {
      await new Promise(requestAnimationFrame)
      values.push(measure())
    }
    return values
  })
  expect(new Set(sizes.map(([w]) => w)).size).toBeGreaterThan(2)
  expect(new Set(sizes.map(([, h]) => h)).size).toBe(1)
  await expect(host.locator('div')).toHaveCSS('overflow', 'visible')
  await expect(host.locator('i').first()).toHaveText('photography')
  expect(
    await host.evaluate((el) => {
      const word = el.shadowRoot.querySelector('i').getBoundingClientRect()
      return word.bottom <= el.getBoundingClientRect().bottom + 1
    }),
  ).toBe(true)
  await host.evaluate((el) => {
    el.innerHTML = '<span>grow</span><span>glide</span>'
  })
  await expect(host.locator('i').first()).toHaveText('grow')
})

test('Bubble keeps text outside the filter and follows external selection across rows', async ({ page }) => {
  const host = await open(page, 'bubble')
  const buttons = host.locator('button')
  await host.evaluate((el) => {
    el.style.width = '185px'
    el.addEventListener('change', (e) => (el.dataset.choice = e.detail.value))
  })
  await buttons.first().press('ArrowRight')
  await expect(buttons.nth(1)).toBeFocused()
  await buttons.nth(1).press('Enter')
  await expect(host).toHaveAttribute('data-choice', '1')
  await host.evaluate((el) => el.setAttribute('value', '4'))
  await expect(buttons.last()).toHaveAttribute('aria-pressed', 'true')
  await expect
    .poll(() =>
      host.evaluate((el) => {
        const r = el.lastElementChild.getBoundingClientRect()
        const y = el.shadowRoot.querySelector('rect').getBoundingClientRect().top
        return r.top > el.firstElementChild.getBoundingClientRect().top && Math.abs(y - r.top) < 1
      }),
    )
    .toBe(true)
  await expect(host.locator('g[filter]')).toHaveText('')
  await expect(buttons.last()).toHaveCSS('filter', 'none')
})

for (const name of ['fluid', 'beams']) {
  test(name + ' preserves controls over the gradient without WebGL', async ({ page }) => {
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type === 'webgl2' ? null : get.call(this, type, ...args)
      }
    })
    const host = await open(page, name)
    await expect(host.locator('canvas')).toBeHidden()
    await expect(host).toHaveCSS('background-image', /radial-gradient/)
    await host.evaluate((el) => {
      const button = document.createElement('button')
      button.textContent = 'Try'
      button.onclick = () => (button.textContent = 'Done')
      el.replaceChildren(button)
    })
    await host.getByText('Try').click()
    await expect(host.getByText('Done')).toBeVisible()
  })

  test(name + ' responds to input, pauses offscreen and restores its context', async ({ page }) => {
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, options) {
        return get.call(this, type, type === 'webgl2' ? { ...options, preserveDrawingBuffer: true } : options)
      }
      const proto = globalThis.WebGL2RenderingContext?.prototype
      if (!proto) return
      const draw = proto.drawArrays
      proto.drawArrays = function (...args) {
        this.canvas.draws = (this.canvas.draws || 0) + 1
        return draw.apply(this, args)
      }
    })
    const host = await open(page, name)
    const canvas = host.locator('canvas')
    test.skip(
      !(await canvas.evaluate((c) => !!c.getContext('webgl2')?.getExtension('EXT_color_buffer_float'))),
      'No float buffer',
    )
    await expect(canvas).toBeVisible()
    await host.evaluate((el) => el.setAttribute('speed', '0'))
    const idle = () =>
      canvas.evaluate(async (c) => {
        const count = c.draws
        await new Promise(requestAnimationFrame)
        await new Promise(requestAnimationFrame)
        return !!count && count === c.draws
      })
    await expect.poll(idle).toBe(true)
    const picture = () => canvas.evaluate((c) => c.toDataURL())
    const before = await picture()
    await host.hover({ position: { x: 20, y: 30 } })
    await host.click({ position: { x: 80, y: 60 } })
    await expect.poll(async () => (await picture()) !== before).toBe(true)
    await host.evaluate((el) => {
      el.setAttribute('speed', '1')
      el.style.transform = 'translateY(-300vh)'
    })
    await expect.poll(idle).toBe(true)
    await host.evaluate((el) => (el.style.transform = ''))
    const supported = await canvas.evaluate((c) => {
      const ext = c.getContext('webgl2').getExtension('WEBGL_lose_context')
      if (!ext) return false
      c.restore = () => ext.restoreContext()
      ext.loseContext()
      return true
    })
    if (supported) {
      await expect(canvas).toBeHidden()
      await canvas.evaluate((c) => c.restore())
      await expect(canvas).toBeVisible()
    }
  })
}

test('scenes keep the height of the preview in low and wide windows', async ({ page }) => {
  for (const name of ['fluid', 'beams', 'badge', 'arc', 'rotor', 'bubble']) {
    await page.setViewportSize({ width: 1440, height: 700 })
    await open(page, name)
    for (const size of [
      { width: 1440, height: 700 },
      { width: 1100, height: 800 },
    ]) {
      await page.setViewportSize(size)
      await expect
        .poll(
          () =>
            page.locator('.stage').evaluate((stage) => {
              const box = stage.getBoundingClientRect()
              const parts = [...stage.querySelectorAll('h3, button, small')].filter(
                (part) => !part.closest('rdev-badge, dialog'),
              )
              const card = stage.querySelector('rdev-badge')?.shadowRoot.querySelector('article')
              return (
                // The stage fills the room beside the settings, and its scene never makes it taller.
                document.querySelector('.workspace').offsetHeight <= Math.max(innerHeight, 832) &&
                [...parts, ...(card ? [card] : [])].every((part) => {
                  const inner = part.getBoundingClientRect()
                  return inner.top >= box.top && inner.bottom <= box.bottom
                })
              )
            }),
          { message: name + ' at ' + size.width, timeout: 20000 },
        )
        .toBe(true)
    }
  }
})
