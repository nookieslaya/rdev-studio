import {test, expect, go} from './helpers.js'

async function open(page, name) {
  await go(page, '/effects/' + name + '/')
  const host = page.locator('.stage rdev-' + name + ':defined')
  await expect(host).toHaveCount(1)
  return host
}

const animations = el => el.getAnimations({subtree:true}).filter(a => a.playState === 'running').length

test('dialog keyboard, invalid duration, live reduced motion and focus return', async ({page}) => {
  const host = await open(page, 'dialog')
  const opener = host.locator('[commandfor]')
  await host.evaluate(el => el.setAttribute('duration', '-1'))
  await opener.focus()
  await page.keyboard.press('Enter')
  const dialog = host.locator('dialog')
  expect(await dialog.evaluate(el => el.getAnimations()[0].effect.getTiming().duration)).toBe(310)
  await expect(dialog).toBeVisible()
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect.poll(() => dialog.evaluate(animations)).toBe(0)
  await page.keyboard.press('Escape')
  await expect(opener).toBeFocused()
  await opener.click()
  await host.evaluate(el => el.dismiss())
  await expect(dialog).toBeHidden()
})

test('tooltip keyboard, Escape and reconnect', async ({page}) => {
  const host = await open(page, 'tooltip')
  const tip = host.locator('[role=tooltip]')
  await page.keyboard.press('Tab')
  await host.locator('button').focus()
  await expect(tip).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(tip).toBeHidden()
  await host.evaluate(el => el.replaceWith(el))
  // The sticky site header may cover the tooltip after scrolling.
  await page.addStyleTag({content:'body > header { display:none }'})
  await host.locator('button').hover()
  await expect(tip).toBeVisible()
  await tip.hover()
  await expect(tip).toBeVisible()
  await page.mouse.move(0, 0)
  await expect(tip).toBeHidden()
  await host.locator('button').hover()
  await expect(tip).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(tip).toBeHidden()
})

test('toast pause on hover and focus, action and dismiss', async ({page}) => {
  const host = await open(page, 'toast')
  await host.evaluate(el => {
    const timers = new Set()
    const {setTimeout, clearTimeout} = window
    window.setTimeout = (fn, delay, ...args) => {
      const id = setTimeout(fn, delay, ...args)
      if (fn.name === 'dismiss' || delay === 6000) timers.add(id)
      return id
    }
    window.clearTimeout = id => { timers.delete(id); clearTimeout(id) }
    el.pending = timers
    el.setAttribute('duration','-100')
    el.show('Saved', 'Undo', () => el.show('Undone'))
  })
  const pending = () => host.evaluate(el => el.pending.size)
  await expect.poll(pending).toBe(1)
  const undo = host.getByText('Undo', {exact:true})
  await undo.hover()
  await expect.poll(pending).toBe(0)
  await undo.focus()
  await page.mouse.move(0,0)
  await expect.poll(pending).toBe(0)
  await page.emulateMedia({reducedMotion:'reduce'})
  await undo.press('Enter')
  await expect(host.getByRole('status')).toHaveText('Undone')
  await host.getByText('Close').click()
  await expect(host.locator('button')).toHaveCount(0)
})

test('toast stack shares one status and swipes horizontally', async ({page}) => {
  const host = await open(page, 'toast')
  await host.evaluate(el => { el.show('First'); el.show('Second') })
  await expect(host.getByRole('status')).toHaveText('FirstSecond')
  const card = host.locator(':scope > div:not([role])').last()
  await card.hover()
  const box = await card.boundingBox()
  await page.mouse.move(box.x + 20, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + 110, box.y + box.height / 2)
  await page.mouse.up()
  await expect(host.getByRole('status')).toHaveText('First')
})

test('switch keyboard change and form value', async ({page}) => {
  const host = await open(page, 'switch')
  await host.evaluate(el => {
    const form = document.createElement('form')
    el.before(form)
    form.append(el)
    el.onchange = () => el.dataset.value = new FormData(form).get('gps')
  })
  await host.getByRole('switch').press('Space')
  await expect(host).toHaveAttribute('data-value','on')
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect.poll(() => host.evaluate(animations)).toBe(0)
})

test('progress native accessible values, finish, stripes and reduced motion', async ({page}) => {
  const host = await open(page, 'progress')
  const meter = host.getByRole('progressbar', {name:'Export'})
  await expect(meter).toHaveJSProperty('max',100)
  await expect(meter).toHaveJSProperty('value',35)
  const next = page.locator('.rift button')
  await next.click()
  await expect(meter).toHaveJSProperty('value',100)
  await expect(host.locator('.finished')).toHaveCount(1)
  await next.click()
  await expect(meter).toHaveJSProperty('position',-1)
  await expect.poll(() => host.evaluate(animations)).toBeGreaterThan(0)
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect.poll(() => host.evaluate(animations)).toBe(0)
  await host.evaluate(el => { el.setAttribute('duration','bad'); el.querySelector('progress').value = 101 })
  await expect(meter).toHaveJSProperty('value',100)
  await expect(host.locator('.finished')).toHaveCount(1)
  await expect(host.locator('span')).toHaveCSS('transition-duration','0.32s')
  await meter.evaluate(el => { el.max = 10; el.value = 5 })
  await expect(host.locator('span')).toHaveAttribute('style', /scaleX\(0\.5\)/)
})

test('transition preview keeps navigation opt-in', async ({page}) => {
  const host = await open(page, 'transition')
  await host.evaluate(el => el.setAttribute('duration', '2000'))
  await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue('--transition-time'))).toBe('300ms')
  await page.locator('.rift button').click()
  await expect(host).toHaveClass(/compact/)
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(host.locator('figure')).toHaveCSS('view-transition-name','none')
  expect(await page.evaluate(() => [...document.styleSheets].some(sheet =>
    [...sheet.cssRules].some(rule => rule.cssText.startsWith('@view-transition'))))).toBe(false)
})

test('transition native links and history on opted-in documents', async ({page}) => {
  await page.route(/\/lib\/[\w-]+\.js$/, route => route.fulfill({
    path:new URL(route.request().url()).pathname.slice(1), contentType:'text/javascript'
  }))
  await page.route('**/collection-*.html', route => route.fulfill({
    contentType:'text/html',
    body:`<!doctype html><style>@view-transition { navigation:auto }</style>
      <script type="module" src="/lib/transition.js"></script>
      <rdev-transition><figure><img src="/photos/cabin-2x.webp" width="100"></figure>
      <h2>Winter</h2></rdev-transition><a href="/collection-b.html">Next</a>`
  }))
  await page.goto('/collection-a.html')
  await expect(page.locator('figure')).toHaveCSS('view-transition-name','rdev-photo')
  await page.getByText('Next').click()
  await expect(page).toHaveURL(/collection-b.html/)
  await page.goBack()
  await expect(page).toHaveURL(/collection-a.html/)
  await page.goForward()
  await expect(page.locator('h2')).toHaveCSS('view-transition-name','rdev-title')
})

for (const name of ['tabs','menu','drawer','dialog','tooltip','toast','switch','progress','transition']) {
  test(name + ' disconnects and reconnects', async ({page}) => {
    const host = await open(page,name)
    expect(await host.evaluate(el => {
      el.show?.('One')
      el.querySelector('button,input')?.click()
      const parent = el.parentNode
      el.remove()
      const clean = !el.show && !el.dismiss && !el.querySelector('dialog[open],.finished,.tabs-line,[role=menuitem]') &&
        !el.getAnimations({subtree:true}).length
      parent.prepend(el)
      return clean
    })).toBe(true)
    if (name === 'toast') {
      await host.evaluate(el => el.show('Two'))
      await expect(host.getByRole('status')).toHaveText('Two')
    }
    if (name === 'progress') await expect(host.locator('span')).toHaveCount(1)
  })
}

test('tabs select on focus, wrap and reject invalid selection', async ({page}) => {
  const host = await open(page,'tabs')
  await host.evaluate(el => {
    el.setAttribute('selected','1.5')
    el.replaceWith(el)
  })
  const tabs = host.getByRole('tab')
  await expect(host.getByRole('tablist')).toHaveAccessibleName('Studio')
  await expect(tabs.first()).toHaveAttribute('aria-selected','true')
  await tabs.first().focus()
  for (const [key,index] of [['ArrowLeft',2],['Home',0],['ArrowRight',1],['End',2]]) {
    await page.keyboard.press(key)
    await expect(tabs.nth(index)).toBeFocused()
    await expect(tabs.nth(index)).toHaveAttribute('aria-selected','true')
  }
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect.poll(() => host.evaluate(animations)).toBe(0)
  await expect(host.getByRole('tabpanel')).toHaveText('Jane Doe')
})

test('menu arrows, Escape, Tab and outside dismissal', async ({page}) => {
  const host = await open(page,'menu')
  const trigger = host.locator('[aria-haspopup=menu]')
  await host.evaluate(el => el.setAttribute('align','invalid'))
  await trigger.press('ArrowUp')
  await expect(host.getByRole('menuitem').last()).toBeFocused()
  await expect(trigger).toHaveAttribute('aria-expanded','true')
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect.poll(() => host.evaluate(animations)).toBe(0)
  const right = el => el.getBoundingClientRect().right
  expect(await host.getByRole('menu').evaluate(right)).toBeCloseTo(await trigger.evaluate(right), 0)
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await trigger.press('ArrowDown')
  await expect(host.getByRole('menuitem').first()).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(trigger).not.toBeFocused()
  await expect(host.getByRole('menu')).toBeHidden()
  await trigger.click()
  await page.mouse.click(2,2)
  await expect(trigger).toHaveAttribute('aria-expanded','false')
})

test('drawer defaults to right and returns focus on Escape and backdrop', async ({page}) => {
  const host = await open(page,'drawer')
  const trigger = host.locator('[data-open-drawer]')
  const dialog = host.getByRole('dialog')
  await host.evaluate(el => el.setAttribute('side','invalid'))
  await trigger.click()
  await expect(dialog).toHaveAccessibleName('Fire line')
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect.poll(() => host.evaluate(animations)).toBe(0)
  expect(await dialog.evaluate(el => el.getBoundingClientRect().right)).toBe(page.viewportSize().width)
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await trigger.click()
  await page.mouse.click(2,2)
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
})

for (const name of ['range','color']) test(name + ' native edits, reset and reconnect', async ({page}) => {
  const host = await open(page, name)
  const range = name === 'range'
  const native = host.locator('input[type=' + name + ']')
  const editor = host.locator(range ? 'input[type=number]' : 'input[type=text]')
  const initial = range ? 65 : '#52ffc9'
  await expect(host).toHaveJSProperty('value', initial)
  await host.evaluate(el => {
    el.parentElement.append(el)
    el.addEventListener('input', event => { el.dataset.source = event.target.name })
  })
  await expect(editor).toHaveCount(1)
  if (range) {
    await native.press('ArrowRight')
    await expect(editor).toHaveValue('70')
  } else {
    await host.getByRole('button', {name:'Accent: #9652ed'}).click()
    await expect(editor).toHaveValue('#9652ed')
    await host.getByRole('button', {name:'Accent: #2962dc'}).press('Space')
    await expect(native).toHaveValue('#2962dc')
  }
  await page.emulateMedia({reducedMotion:'reduce'})
  const value = range ? 35 : '#abcdef'
  await editor.fill(range ? '35' : 'ABCDEF')
  await editor.blur()
  await expect(host).toHaveJSProperty('value', value)
  await expect(host).toHaveAttribute('data-source', range ? 'opacity' : 'accent')
  expect(await native.evaluate(el => new FormData(el.form).get(el.name))).toBe(String(value))
  await editor.fill(range ? '37' : '#invalid')
  if (range) await expect(host.getByRole('status')).toHaveText('0–100, step 5')
  await editor.blur()
  await expect(editor).toHaveValue(String(value))
  await expect.poll(() => host.evaluate(animations)).toBe(0)
  await native.evaluate(el => el.form.reset())
  await expect(editor).toHaveValue(String(initial))
})
