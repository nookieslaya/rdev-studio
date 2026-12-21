import {test, expect} from '@playwright/test'

const url = '/themes/riftroom/'
const pine = 'rgb(35, 79, 66)'
const ink = 'rgb(32, 37, 31)'

test('Riftroom stays scoped and follows mode and accent', async ({page}) => {
  await page.goto(url)
  await page.evaluate(() => {
    document.documentElement.removeAttribute('data-rdev-theme')
    document.querySelector('.columns').insertAdjacentHTML('beforeend',
      '<aside><button class="rdev-button" data-kind="primary">Plain</button><rdev-switch><input type="checkbox" role="switch" checked></rdev-switch></aside>')
  })
  const panel = page.locator('.panel').first()
  const primary = panel.locator('[data-kind=primary]').first()
  await expect(primary).toHaveCSS('background-color', pine)
  await expect(page.locator('.columns aside button')).not.toHaveCSS('background-color', pine)
  await expect(page.locator('.columns aside input')).toHaveCSS('background-image', /rgb\(0, 105, 84\)/)
  await expect(panel.locator('rdev-check-trace input')).toHaveCSS('width', '24px')
  await expect(panel.locator('dialog')).toHaveCSS('background-color', 'rgb(255, 254, 247)')
  await expect(panel.locator('rdev-shine [data-size=sm]')).toHaveCSS('min-height', '32px')
  await panel.evaluate(el => el.dataset.rdevMode = 'dark')
  await expect(primary).toHaveCSS('background-color', 'rgb(155, 223, 190)')
  await expect(panel.locator('dialog')).toHaveCSS('color', 'rgb(250, 248, 237)')
  await expect.poll(() => panel.locator('[role=switch]').evaluate(el =>
    getComputedStyle(el, '::before').backgroundColor)).toBe('rgb(21, 32, 27)')
  await panel.evaluate(el => el.dataset.accent = 'Clay')
  await expect(primary).toHaveCSS('background-color', 'rgb(255, 177, 148)')
})

test('Riftroom Switch, Toast, Tooltip and Progress use the palette', async ({page}) => {
  await page.goto(url)
  const panel = page.locator('.panel').first()
  await expect(panel.locator('[role=switch]')).toHaveCSS('background-image', /rgb\(35, 79, 66\)/)
  await expect(panel.locator('rdev-progress span')).toHaveCSS('background-color', pine)
  await panel.locator('[data-help]').focus()
  await expect(panel.locator('[role=tooltip]')).toBeVisible()
  await expect(panel.locator('[role=tooltip]')).toHaveCSS('background-color', ink)
  await panel.getByText('Show toast').click()
  await expect(panel.locator('rdev-toast > div:not([role])')).toHaveCSS('background-color', ink)
  const close = panel.locator('rdev-toast button')
  await close.hover()
  await expect(close).toHaveCSS('text-decoration-line', 'none')
  await expect(close).toHaveCSS('box-shadow', 'none')
  await expect(close).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
})

test('Riftroom controls expose focus, disabled and invalid states', async ({page}) => {
  await page.goto(url)
  await page.locator('#accent').focus()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')
  await expect(page.locator('#accent:focus-visible')).toHaveCSS('outline-width', '3px')
  await expect(page.locator('button:disabled').first()).toHaveCSS('opacity', '0.55')
  const email = page.locator('.panel [type=email]').first()
  await expect(email).toHaveCSS('border-top-color', 'rgb(170, 56, 36)')
  await email.fill('hello@example.org')
  await expect(email).toHaveAttribute('aria-invalid', 'false')
})

test('Riftroom sheet and settings have motion buttons and usable targets', async ({page}) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  await page.setViewportSize({width:390, height:844})
  await page.goto(url)
  await expect(page.locator('.panel')).toHaveCount(2)
  await page.locator('#accent').selectOption('Indigo')
  await expect(page.locator('.panel rdev-progress').first().locator('span')).toHaveCSS('background-color', 'rgb(64, 78, 149)')
  await page.getByRole('button', {name:'Get code'}).click()
  const box = page.locator('#codebox')
  await expect(box).toBeVisible()
  await expect(box.locator('code')).toContainText('npm install')
  await box.locator('[value="index.html"]').click()
  await expect(box.locator('code')).toContainText('data-rdev-theme="riftroom"')
  await page.keyboard.press('Escape')
  await expect(box).toBeHidden()
  await page.getByText('Save settings').click()
  await expect(page.locator('main > rdev-toast')).toContainText('Settings saved')
  expect(await page.locator('button,a').evaluateAll(nodes => nodes.filter(el =>
    !el.closest('rdev-roll,rdev-press-button,rdev-shine,rdev-spill,rdev-trace,rdev-segment,rdev-submit,rdev-hold')
  ).map(el => el.outerHTML))).toEqual([])
  expect(await page.locator('button,a,input,select,textarea,summary').evaluateAll(nodes =>
    nodes.filter(el => el.getClientRects().length && Math.min(el.offsetWidth, el.offsetHeight) < 24)
      .map(el => el.outerHTML))).toEqual([])
  expect(errors).toEqual([])
})

test('select-motion shows one arrow and a contrasting checkmark', async ({page}) => {
  await page.goto(url)
  const custom = await page.evaluate(() =>
    CSS.supports('(appearance:base-select) and selector(select::picker(select))'))
  const fields = page.locator('rdev-select-motion > select')
  await expect(fields.first()).toBeVisible()
  for (const field of await fields.all()) {
    await expect(field).toHaveCSS('background-image', custom ? 'none' : /linear-gradient/)
    if (!custom) continue
    await expect(field).toHaveCSS('appearance', 'base-select')
    await expect(field).toHaveCSS('align-items', 'center')
    await field.click()
    await expect(field).toHaveJSProperty('selectedIndex', 0)
    await expect.poll(() => field.evaluate(el => el.matches(':open'))).toBe(true)
    expect(await field.evaluate(el => {
      const row = el.selectedOptions[0]
      return getComputedStyle(el, '::picker-icon').backgroundColor === getComputedStyle(el).color &&
        getComputedStyle(row, '::checkmark').color === getComputedStyle(row).color
    })).toBe(true)
    await page.keyboard.press('Escape')
  }
})
