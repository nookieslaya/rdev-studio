import { test, expect, go } from './helpers.js'

const names = ['combobox', 'calendar', 'command', 'passcode', 'stepper', 'tags']
async function open(page, name) {
  await go(page, '/effects/' + name + '/')
  const host = page.locator('.stage rdev-' + name + ':defined')
  await expect(host).toHaveCount(1)
  return host
}
// Collects the events that the native field sends to a form.
const listen = (host) => host.evaluate((el) => {
  el.seen = []
  for (const type of ['input', 'change', 'run', 'complete']) el.addEventListener(type, (event) => el.seen.push(type))
})
const seen = (host) => host.evaluate((el) => el.seen.splice(0))
const inForm = (host) => host.evaluate((el) => {
  const form = document.createElement('form')
  el.before(form)
  form.append(el)
  form.addEventListener('submit', (event) => event.preventDefault())
})
const data = (host) => host.evaluate((el) => Object.fromEntries(new FormData(el.closest('form'))))

test('combobox searches without accents, chooses by keyboard, clears and resets', async ({ page }) => {
  const host = await open(page, 'combobox')
  await inForm(host)
  await listen(host)
  const input = host.getByRole('combobox')
  await expect(input).toHaveAccessibleName('Where to?')
  await input.click()
  await input.fill('tromso')
  await expect(host.getByRole('option')).toHaveCount(1)
  expect(await seen(host)).toEqual([])
  await input.press('Enter')
  await expect(input).toHaveValue('Tromsø')
  await expect(host.getByRole('listbox')).toBeHidden()
  expect(await seen(host)).toEqual(['input', 'change'])
  expect(await data(host)).toEqual({ place: 'tromso' })
  await input.click()
  await input.fill('zzz')
  await expect(host.locator('.rd-empty')).toHaveText('Nothing matches “zzz”.')
  await input.press('Escape')
  await expect(input).toHaveValue('Tromsø')
  await host.getByRole('button', { name: 'Clear' }).click()
  expect(await data(host)).toEqual({ place: '' })
  await input.press('Escape')
  await input.press('ArrowDown')
  await input.press('ArrowDown')
  await input.press('Enter')
  await expect(input).toHaveValue('Etna')
  await host.evaluate((el) => el.closest('form').reset())
  await expect(input).toHaveValue('')
})

test('combobox stays in view, takes new options and reports a missing choice', async ({ page }) => {
  const host = await open(page, 'combobox')
  await inForm(host)
  const input = host.getByRole('combobox'), list = host.getByRole('listbox')
  await host.evaluate((el) => {
    Object.assign(el.style, { position: 'fixed', bottom: '10px', left: '10px', width: '260px' })
    el.querySelector('select').required = true
  })
  await input.click()
  await expect(list).toBeInViewport({ ratio: 0.99 })
  expect((await list.boundingBox()).y).toBeLessThan((await input.boundingBox()).y)
  await input.press('Escape')
  expect(await host.evaluate((el) => el.closest('form').reportValidity())).toBe(false)
  await expect(host.getByRole('alert')).not.toBeEmpty()
  await expect(input).toBeFocused()
  await host.evaluate((el) => el.querySelector('select').add(new Option('Oslo', 'oslo')))
  await input.fill('oslo')
  await input.press('Enter')
  await expect(input).toHaveValue('Oslo')
  await expect(host.getByRole('alert')).toBeEmpty()
  await host.evaluate((el) => { el.querySelector('select').disabled = true })
  await expect(input).toBeDisabled()
})

test('calendar picks by click, keyboard and words', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-23T12:00:00'))
  const host = await open(page, 'calendar')
  await inForm(host)
  await listen(host)
  const typed = host.getByRole('textbox', { name: 'Dates' }), hint = host.getByRole('status')
  const chosen = () => data(host)
  await typed.fill('next weekend')
  await expect(hint).toContainText('2 nights')
  await typed.press('Enter')
  expect(await chosen()).toEqual({ from: '2027-01-01', to: '2027-01-03' })
  expect(new Set(await seen(host))).toEqual(new Set(['input', 'change']))
  for (const [words, from, to] of [['12-18 jan', '2027-01-12', '2027-01-18'], ['3 nights from friday', '2026-12-25', '2026-12-28'], ['28 dec to 2 jan', '2026-12-28', '2027-01-02']]) {
    expect(await host.evaluate((el, text) => el.pick(text), words), words).toBe(true)
    expect(await chosen()).toEqual({ from, to })
  }
  // The past is blocked and nonsense changes nothing.
  for (const words of ['2020-01-01', '31 feb', 'soup']) expect(await host.evaluate((el, text) => el.pick(text), words)).toBe(false)
  expect(await chosen()).toEqual({ from: '2026-12-28', to: '2027-01-02' })
  await host.evaluate((el) => el.clear())
  expect(await chosen()).toEqual({ from: '', to: '' })
  const day = (n) => host.locator(`[aria-label*="December ${n}, 2026"], [aria-label*="${n} December 2026"]`)
  await day(28).click()
  await expect(hint).toHaveText('Now choose the last day')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await expect(day(30)).toBeFocused()
  await page.keyboard.press('Enter')
  expect(await chosen()).toEqual({ from: '2026-12-28', to: '2026-12-30' })
  await page.keyboard.press('PageDown')
  await expect(host.locator('[data-day]:focus')).toHaveAccessibleName(/January 30|30 January/)
})

test('calendar works with one input, limits, another language and Sunday first', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-23T12:00:00'))
  const host = await open(page, 'calendar')
  await host.evaluate((el) => {
    const form = document.createElement('form')
    form.innerHTML = '<rdev-calendar locale="pl" sunday count="days"><input type="date" name="day" min="2026-12-20" max="2026-12-26" value="2026-12-24" aria-label="Day"></rdev-calendar>'
    el.closest('.stage').append(form)
  })
  const one = page.locator('rdev-calendar[locale=pl]')
  await expect(one.locator('caption').first()).toHaveText(/grudzień 2026/i)
  await expect(one.locator('th').first()).toHaveText(/niedz/i)
  await one.locator('[data-day][data-end]').press('ArrowRight')
  await page.keyboard.press('Enter')
  expect(await data(one)).toEqual({ day: '2026-12-25' })
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Enter')
  expect(await data(one)).toEqual({ day: '2026-12-26' })
})

test('command runs, opens a page of commands and goes back', async ({ page }) => {
  const host = await open(page, 'command')
  await host.evaluate((el) => { el.runs = []; el.addEventListener('run', (event) => el.runs.push(event.detail)) })
  await host.locator('[data-open-command]').click()
  const dialog = host.locator('dialog'), input = host.getByRole('combobox')
  expect(await dialog.evaluate((el) => el.matches(':modal'))).toBe(true)
  await expect(input).toBeFocused()
  await input.fill('place')
  await expect(host.getByRole('option')).toHaveCount(1)
  await input.press('Enter')
  await expect(host.getByRole('option')).toHaveCount(3)
  await input.press('Escape')
  await expect(host.locator('.rd-crumb')).toBeHidden()
  await expect(host.getByRole('option')).toHaveCount(5)
  // Search reaches the inner pages too.
  await input.fill('tromso')
  await input.press('Enter')
  expect(await host.evaluate((el) => el.runs)).toEqual([{ value: 'tromso', title: 'Tromsø' }])
  await expect.poll(() => dialog.evaluate((el) => el.matches(':modal'))).toBe(false)
  await expect(host.locator('[data-open-command]')).toBeFocused()
  await host.evaluate((el) => { el.removeAttribute('inline'); el.setAttribute('shortcut', 'j') })
  await expect(dialog).toBeHidden()
  await page.keyboard.press('Control+j')
  await expect(input).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})

test('command on the page keeps its search after a click beside it, and the window closes that way', async ({ page }) => {
  const host = await open(page, 'command')
  const input = host.getByRole('combobox'), dialog = host.locator('dialog')
  await input.fill('copy')
  await page.locator('h1').click()
  await expect(input).toHaveValue('copy')
  await expect(host.getByRole('option')).toHaveCount(1)
  await host.locator('[data-open-command]').click()
  await expect.poll(() => dialog.evaluate((el) => el.matches(':modal'))).toBe(true)
  await page.mouse.click(5, 400)
  await expect.poll(() => dialog.evaluate((el) => el.matches(':modal'))).toBe(false)
  await expect(dialog).toBeVisible()
})

test('passcode reports a full code once, takes a paste and shows the answers', async ({ page }) => {
  const host = await open(page, 'passcode')
  await listen(host)
  const input = host.getByRole('textbox')
  await input.click()
  await page.keyboard.type('12a34 56')
  await expect(input).toHaveValue('123456')
  await expect(host.getByRole('status')).toHaveText('Checking the code')
  expect((await seen(host)).filter((type) => type === 'complete')).toHaveLength(1)
  await expect(host.getByRole('status')).toHaveText('That code is not right. Type it again.')
  await expect(input).toHaveAttribute('aria-invalid', 'true')
  await input.evaluate((el) => {
    el.select()
    const clipboardData = new DataTransfer()
    clipboardData.setData('text', '246 810')
    const event = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'clipboardData', { value: clipboardData })
    el.dispatchEvent(event)
  })
  await expect(input).toHaveValue('246810')
  await expect(host).toHaveAttribute('data-state', 'done')
  await expect(input).not.toBeEditable()
  await host.evaluate((el) => el.reset())
  await expect(input).toHaveValue('')
  await expect(input).toBeEditable()
})

test('stepper clicks, holds, drags, types and stops at its limits', async ({ page }) => {
  const host = await open(page, 'stepper')
  await inForm(host)
  await listen(host)
  const input = host.getByRole('spinbutton', { name: 'People' })
  const more = host.getByRole('button', { name: 'More: People' }), less = host.getByRole('button', { name: 'Less: People' })
  await more.click()
  await expect(input).toHaveValue('3')
  expect(await seen(host)).toEqual(['input', 'change'])
  await less.click()
  await less.click()
  // At the limit the button says it is disabled, but keeps the focus.
  await less.click({ force: true })
  await expect(input).toHaveValue('1')
  await expect(less).toHaveAttribute('aria-disabled', 'true')
  await more.hover()
  await page.mouse.down()
  await expect.poll(() => input.inputValue().then(Number)).toBeGreaterThan(4)
  await page.mouse.up()
  const held = await input.inputValue()
  expect((await seen(host)).at(-1)).toBe('change')
  await page.mouse.move(0, 0)
  expect(await input.inputValue()).toBe(held)
  const box = await input.boundingBox()
  await input.fill('10')
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 43, box.y + box.height / 2, { steps: 4 })
  await page.mouse.up()
  await expect(input).toHaveValue('13')
  await input.fill('90')
  await input.press('Tab')
  await expect(input).toHaveValue('24')
  // Fractions and negative numbers roll as well.
  await input.evaluate((el) => { el.min = '-1'; el.max = '1'; el.step = '0.1'; el.value = '0.2' })
  await host.evaluate((el) => el.add(0.1))
  await expect(input).toHaveValue('0.3')
  await host.evaluate((el) => { el.add(-9) })
  await expect(input).toHaveValue('-1')
  await host.evaluate((el) => el.closest('form').reset())
  await expect(input).toHaveValue('2')
})

test('tags add, split, limit, remove and undo', async ({ page }) => {
  const host = await open(page, 'tags')
  await inForm(host)
  await listen(host)
  const editor = host.getByRole('textbox', { name: 'Topics' }), status = host.getByRole('status')
  const value = async () => (await data(host)).topics
  await host.getByRole('button', { name: 'Drone' }).click()
  expect(await value()).toBe('Sunrise, Hiking, Drone')
  expect(await seen(host)).toEqual(['input', 'change'])
  await editor.fill('  night   sky ')
  await editor.press('Enter')
  expect(await value()).toBe('Sunrise, Hiking, Drone, night sky')
  await editor.fill('SUNRISE')
  await editor.press('Enter')
  await expect(status).toHaveText('Sunrise is already on the list.')
  await editor.press('Backspace')
  await page.keyboard.press('Backspace')
  expect(await value()).toBe('Sunrise, Hiking, Drone')
  await status.getByRole('button', { name: 'Undo' }).click()
  expect(await value()).toBe('Sunrise, Hiking, Drone, night sky')
  await editor.fill('a, b, c, d')
  await editor.press('Enter')
  await expect(status).toContainText('That is all 7')
  expect(await value()).toBe('Sunrise, Hiking, Drone, night sky, a, b, c')
  await host.evaluate((el) => el.closest('form').reset())
  await expect(host.locator('.rd-chip')).toHaveCount(2)
})

for (const name of names) {
  test(name + ' leaves nothing behind, works again and stays still on request', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await go(page, '/effects/' + name + '/')
    const host = page.locator('.stage rdev-' + name + ':defined')
    await expect(host).toHaveCount(1)
    const result = await host.evaluate(async (el) => {
      const size = () => el.querySelectorAll('*').length
      const before = size()
      const parent = el.parentElement, next = el.nextSibling
      el.remove()
      const bare = el.querySelectorAll('[class^=rd-]').length
      const field = el.querySelector('input, select')
      const free = !field?.hidden
      for (let i = 0; i < 3; i++) { parent.insertBefore(el, next); el.remove() }
      parent.insertBefore(el, next)
      await new Promise(requestAnimationFrame)
      return { same: size() === before, bare, free, running: el.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length }
    })
    expect(result).toEqual({ same: true, bare: 0, free: true, running: 0 })
  })
}

test('fields added after the element still connect', async ({ page }) => {
  await open(page, 'stepper')
  await page.evaluate(() => {
    const el = document.createElement('rdev-stepper')
    document.body.append(el)
    el.innerHTML = '<input type="number" aria-label="Late" value="5">'
  })
  await expect(page.getByRole('button', { name: 'More: Late' })).toBeVisible()
})

test('one set of variables on a parent colors all six', async ({ page }) => {
  await open(page, 'tags')
  await page.evaluate((names) => {
    const box = document.createElement('div')
    box.id = 'box'
    box.style.cssText = '--rdev-paper: rgb(1, 2, 3); --rdev-ink: rgb(4, 5, 6)'
    box.innerHTML = names.map((name) => `<rdev-${name}></rdev-${name}>`).join('')
    document.body.append(box)
  }, names)
  for (const name of names) await expect(page.locator('#box rdev-' + name)).toHaveCSS('color', 'rgb(4, 5, 6)')
})

test('the names of effects fit beside the star', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  for (const name of ['combobox', 'sideways', 'command']) {
    await open(page, name)
    const [title, star] = [page.locator('.title-row h1'), page.locator('.title-row .star')]
    await expect.poll(() => title.evaluate((el) => el.scrollWidth <= el.clientWidth && el.clientHeight < 90)).toBe(true)
    await expect(star).toBeInViewport({ ratio: 1 })
    // Some systems do not shrink letters evenly. A fixed space between them does the same.
    await title.evaluate((el) => {
      document.head.append(Object.assign(document.createElement('style'), { textContent: '.title-row h1 { letter-spacing: 3px !important }' }))
      el.parentElement.style.width = '280px'
    })
    await expect.poll(() => title.evaluate((el) => el.style.fontSize !== '' && el.scrollWidth <= el.clientWidth)).toBe(true)
  }
})

test('a clicked reset button also updates the linked editors', async ({ page }) => {
  await open(page, 'stepper')
  await page.evaluate(() => {
    const form = document.createElement('form')
    form.id = 'reset-form'
    form.style.cssText = 'position: fixed; inset: 0; z-index: 9999; background: white'
    form.innerHTML = '<rdev-range><input type="range" aria-label="Opacity" value="20"></rdev-range><rdev-stepper><input type="number" aria-label="Guests" value="2"></rdev-stepper><rdev-tags><input type="text" aria-label="Words" value="one"></rdev-tags><button type="reset">Start again</button>'
    document.body.append(form)
  })
  const form = page.locator('#reset-form')
  await expect(form.locator('rdev-range input')).toHaveCount(2)
  await form.locator('input[type=range]').fill('80')
  await expect(form.locator('rdev-range input:not([type=range])')).toHaveValue('80')
  await form.getByRole('button', { name: 'More: Guests' }).click()
  await form.getByRole('textbox', { name: 'Words' }).fill('two')
  await page.keyboard.press('Enter')
  await expect(form.locator('.rd-chip')).toHaveCount(2)
  await form.getByRole('button', { name: 'Start again' }).click()
  await expect(form.locator('rdev-range input:not([type=range])')).toHaveValue('20')
  await expect(form.getByRole('spinbutton', { name: 'Guests' })).toHaveValue('2')
  await expect(form.locator('.rd-chip')).toHaveCount(1)
})

for (const width of [360, 390]) {
  test('the six fit a ' + width + ' px phone and leave vertical scrolling alone', async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    for (const name of names) {
      const host = await open(page, name)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), name).toBeLessThanOrEqual(0)
      // Every finger can start a vertical scroll on the element.
      const blocked = await host.evaluate((el) => [el, ...el.querySelectorAll('*')].filter((child) => ['none', 'pan-x'].includes(getComputedStyle(child).touchAction)).length)
      expect(blocked, name).toBe(0)
    }
  })
}

test('the six become still when the preference changes', async ({ page }) => {
  for (const name of names) {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const host = await open(page, name)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect.poll(() => host.evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length)).toBe(0)
  }
})
