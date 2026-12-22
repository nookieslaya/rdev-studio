import { test, expect, go } from './helpers.js'
import { properties } from '../site/props.js'
import { insides } from '../site/example.js'

const names = ['pointer', 'tug', 'glimpse', 'trail', 'peek', 'wake', 'toss', 'roam']

async function open(page, name) {
  await go(page, '/effects/' + name + '/')
  const host = page.locator('.stage rdev-' + name).first()
  await host.scrollIntoViewIfNeeded()
  await expect.poll(() => host.evaluate(el => el.active)).toBe(true)
  return host
}

for (const name of names) {
  test(name + ' settings, RTL, reduced motion and reconnect', async ({page}) => {
    await page.setViewportSize({width:390, height:840})
    const host = await open(page, name)
    for (const [key] of properties[name]) {
      const field = page.locator('.settings [name="' + key + '"]')
      const expected = await field.evaluate(input => {
        if (input.type === 'color') input.value = '#346789'
        else if (input.type === 'range') input.stepUp()
        else input.value = input.name === 'label' ? 'Switch view' : input.value
        input.dispatchEvent(new Event('input', {bubbles:true}))
        return input.value
      })
      expect(await host.evaluate((el, k) => k.startsWith('--') ? el.style.getPropertyValue(k) : el.getAttribute(k), key)).toBe(expected)
    }
    await host.evaluate(el => document.documentElement.dir = 'rtl')
    await page.emulateMedia({reducedMotion:'reduce'})
    await expect.poll(() => host.evaluate(el => el.still && !el.frame && !el.active)).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.emulateMedia({reducedMotion:'no-preference'})
    await host.scrollIntoViewIfNeeded()
    await expect.poll(() => host.evaluate(el => el.active)).toBe(true)
    expect(await host.evaluate(el => {
      const parent = el.parentElement, next = el.nextSibling, events = el.events
      el.remove()
      const clean = events.signal.aborted && !el.frame &&
        !el.matches('[data-live],[data-open],[data-drawing],[data-peek],[data-tracking]') &&
        !el.querySelector('canvas,.pointer-shape,.trail-field,[inert],[style*="--pose"],[style*="--squash"]')
      parent.insertBefore(el, next)
      return clean && !el.events.signal.aborted
    })).toBe(true)
    await expect.poll(() => host.evaluate(el => el.active)).toBe(true)
  })
}

test('library examples retain their authored markup after removal', async ({page}) => {
  await open(page, 'pointer')
  for (const name of names) {
    const markup = insides(name)
    expect(await page.evaluate(async ({name, markup}) => {
      const el = document.createElement('rdev-' + name)
      el.innerHTML = markup
      el.setAttribute('aria-label', 'Original')
      el.tabIndex = 0
      if (name === 'peek') el.setAttribute('label', 'Toggle')
      const before = el.outerHTML
      document.body.append(el)
      el.remove()
      return el.outerHTML === before
    }, {name, markup}), name).toBe(true)
  }
})

test('Pointer hit testing, strip wheel, keyboard and focus', async ({page}) => {
  const host = await open(page, 'pointer')
  const target = host.locator('[data-pointer=View]').first()
  await target.hover()
  await expect(host.locator('.pointer-shape')).toHaveText('View')
  await target.hover({trial:true})
  const strip = host.locator('[data-pointer=Drag]')
  await strip.hover()
  await page.mouse.wheel(0, 60)
  await expect.poll(() => strip.evaluate(el => el.scrollLeft)).toBeGreaterThan(0)
  await strip.evaluate(el => el.scrollLeft = 0)
  await strip.press('ArrowRight')
  await expect.poll(() => strip.evaluate(el => el.scrollLeft)).toBeGreaterThan(0)
  // Safari skips links on Tab by default, so it focuses the last link after the key press.
  if (test.info().project.name === 'webkit') await host.locator('section > a').last().focus()
  else await page.keyboard.press('Shift+Tab')
  await expect(host.locator('a:focus-visible')).toHaveCount(1)
  await host.evaluate(el => document.activeElement.blur())
  await page.mouse.move(0, 0)
  await expect(host.locator('.pointer-shape')).toBeHidden()
})

test('Tug and Wake use numeric defaults outside the allowed range', async ({page}) => {
  for (const [name, key, fallback] of [['tug','strength',.35], ['wake','strength',.65], ['wake','calm',.45]]) {
    const host = await open(page, name)
    expect(await host.evaluate((el, [key, fallback]) => [null,'','bad','-1','1.1','0','1'].map(value => {
      if (value === null) el.removeAttribute(key)
      else el.setAttribute(key, value)
      return el.num(key, fallback, 0, 1)
    }), [key, fallback])).toEqual([fallback,fallback,fallback,fallback,fallback,0,1])
    if (name === 'tug') {
      await host.hover({position:{x:5,y:12}})
      await expect.poll(() => host.evaluate(el => Math.hypot(el.x, el.y))).toBeGreaterThan(0)
    }
  }
})

test('Glimpse and Trail react within the stage', async ({page}) => {
  const rows = await open(page, 'glimpse')
  await rows.locator('a').first().hover()
  if (await page.evaluate(() => matchMedia('(hover:hover) and (pointer:fine)').matches))
    await expect(rows.locator('canvas')).toBeVisible()
  await page.mouse.move(0, 0)
  await expect(rows.locator('canvas')).toBeHidden()
  const trail = await open(page, 'trail')
  await trail.hover()
  await expect(trail.locator('.trail-field img').first()).toBeVisible()
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(trail.locator('.trail-field img')).toHaveCount(0)
  await expect(trail.locator(':scope > img').first()).toBeVisible()
})

test('Peek clips immediately and switches accessible layers', async ({page}) => {
  const host = await open(page, 'peek')
  const front = host.locator(':scope > div').first(), back = host.locator(':scope > div').last()
  await expect(back).toHaveCSS('clip-path', /^path\(/)
  await expect(back).toHaveJSProperty('inert', true)
  await host.press('Enter')
  await expect(host).toHaveAttribute('aria-pressed','true')
  await expect(front).toHaveJSProperty('inert',true)
  await expect(back).toHaveJSProperty('inert',false)
  await page.emulateMedia({reducedMotion:'reduce'})
  await host.press('Space')
  await expect(host).toHaveAttribute('aria-pressed','false')
  await expect(front).toHaveJSProperty('inert',false)
  await expect(back).toHaveJSProperty('inert',true)
})

test('Wake restores a lost context and accepts another drop', async ({page}) => {
  const host = await open(page, 'wake')
  await host.locator('img').evaluate(img => img.decode())
  test.skip(!await host.evaluate(el => !!el.g?.getExtension('WEBGL_lose_context')), 'WebGL2 context loss unavailable')
  await host.press('Enter')
  await expect(host.locator('canvas')).toBeVisible()
  const ext = await host.evaluateHandle(el => el.g.getExtension('WEBGL_lose_context'))
  await ext.evaluate(e => e.loseContext())
  await expect.poll(() => host.evaluate(el => !el.g)).toBe(true)
  await expect(host.locator('img')).toBeVisible()
  await ext.evaluate(e => e.restoreContext())
  await expect.poll(() => host.evaluate(el => !!el.g)).toBe(true)
  await host.evaluate(el => el.drop(.2,.8))
  await expect(host.locator('canvas')).toBeVisible()
})

test('Wake without WebGL2 leaves the photograph visible', async ({page}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      return type === 'webgl2' ? null : original.call(this, type, ...args)
    }
  })
  const host = await open(page, 'wake')
  await host.locator('img').evaluate(img => img.decode())
  await host.evaluate(el => el.drop())
  await expect(host.locator('canvas')).toHaveCount(0)
  await expect(host.locator('img')).toBeVisible()
})

test('Peek stops off screen and on visibility changes', async ({page}) => {
  const host = await open(page, 'peek')
  const running = () => host.evaluate(el => !!el.frame)
  await expect.poll(running).toBe(true)
  await host.evaluate(el => el.style.display = 'none')
  await expect.poll(running).toBe(false)
  await host.evaluate(el => el.style.removeProperty('display'))
  await expect.poll(running).toBe(true)
  await page.evaluate(() => {
    Object.defineProperty(document,'hidden',{value:true, configurable:true})
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect.poll(running).toBe(false)
  await page.evaluate(() => {
    delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect.poll(running).toBe(true)
})

for (const name of ['pointer','toss','roam']) {
  test(name + ' clicks a link but suppresses a drag', async ({page}) => {
    const stageHost = await open(page, name)
    const host = page.locator('body > rdev-' + name)
    await stageHost.evaluate(el => {
      el.remove()
      el.className = ''
      const link = '<a style="display:block;width:130px;height:48px" href="#clicked">Open</a>'
      el.innerHTML = el.localName === 'rdev-pointer' ? '<div data-pointer="Drag" style="width:220px">' + link.repeat(4) + '</div>' : link
      el.style.cssText = 'height:320px;width:320px'
      document.body.replaceChildren(el)
      el.addEventListener('click', event => {
        event.preventDefault()
        if (event.target.closest('a')) el.dataset.clicked = 'yes'
      })
      scrollTo(0,0)
    })
    await expect.poll(() => host.evaluate(el => el.active && !el.frame && (!el.items || el.quiet > 48))).toBe(true)
    const link = host.locator('a:not([inert])').first()
    await link.click()
    await expect(host).toHaveAttribute('data-clicked','yes')
    await host.evaluate(el => delete el.dataset.clicked)
    const box = await link.boundingBox()
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width / 2 - 35, box.y + box.height / 2, {steps:6})
    await page.mouse.up()
    await expect(host).not.toHaveAttribute('data-clicked','yes')
    if (name === 'pointer') expect(await host.locator('div').first().evaluate(el => el.scrollLeft)).toBeGreaterThan(0)
    if (name === 'roam') {
      await link.press('ArrowRight')
      await expect.poll(() => host.evaluate(el => el.v)).toBeLessThan(0)
    }
  })
}

test.describe('touch', () => {
  test.use({hasTouch:true, viewport:{width:390,height:840}})
  test('Roam enters and releases two-axis exploration', async ({page}) => {
    const host = await open(page, 'roam')
    await host.tap({position:{x:120,y:140}})
    await expect(host).toHaveAttribute('data-free','')
    await page.keyboard.press('Escape')
    await expect(host).not.toHaveAttribute('data-free','')
    await host.tap({position:{x:120,y:140}})
    await page.locator('.stage [data-roam-exit]').tap()
    await expect(host).not.toHaveAttribute('data-free','')
  })
  for (const name of ['pointer','trail','peek','wake','toss','roam']) {
    test(name + ' allows vertical scrolling', async ({page,browserName}) => {
      test.skip(browserName !== 'chromium', 'CDP touch input')
      const host = await open(page,name)
      await host.evaluate(el => {
        document.body.replaceChildren(el)
        document.body.style.cssText = 'height:200vh;display:block;overflow:visible'
        el.style.cssText = 'height:90vh;width:100%'
        if (el.localName === 'rdev-pointer') {
          const strip = el.querySelector('[data-pointer=Drag]')
          el.replaceChildren(strip)
          strip.style.height = '90vh'
        }
        scrollTo(0,0)
      })
      const client = await page.context().newCDPSession(page)
      for (const y of [600,510,420,330,240,0]) {
        await client.send('Input.dispatchTouchEvent', {
          type:y === 600 ? 'touchStart' : y ? 'touchMove' : 'touchEnd',
          touchPoints:y ? [{x:220,y}] : [],
        })
      }
      await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)
    })
  }
})

test.describe('without JavaScript', () => {
  test.use({javaScriptEnabled:false})
  test('authored content stays visible', async ({page,baseURL}) => {
    await page.setContent('<base href="' + baseURL + '">' + names.map(n => '<rdev-' + n + '>' + insides(n) + '</rdev-' + n + '>').join('')
      // This page has no address of its own, so the test server's photos would be refused.
      .replaceAll(' crossorigin="anonymous"', ''))
    for (const n of names) await expect(page.locator('rdev-' + n + ' > *').first()).toBeVisible()
  })
})
