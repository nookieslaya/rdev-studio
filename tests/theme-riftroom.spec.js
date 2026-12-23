import {test, expect} from '@playwright/test'

const url = '/themes/riftroom/'
const pine = 'rgb(35, 79, 66)'
const ink = 'rgb(32, 37, 31)'

test('Riftroom stays scoped and follows mode and accent', async ({page}) => {
  await page.goto(url)
  await page.evaluate(() => {
    document.querySelector('.riftroom').removeAttribute('data-rdev-theme')
    document.querySelector('.columns').insertAdjacentHTML('beforeend',
      '<aside><button class="rdev-button" data-kind="primary">Plain</button><rdev-switch><input type="checkbox" role="switch" checked></rdev-switch></aside>')
  })
  const panel = page.locator('.panel').first()
  const primary = panel.locator('[data-kind=primary]').first()
  await expect(primary).toHaveCSS('background-color', pine)
  await expect(page.locator('.columns aside button')).not.toHaveCSS('background-color', pine)
  await expect(page.locator('.columns aside input')).toHaveCSS('background-image', /rgb\(0, 105, 84\)/)
  await expect(panel.locator('rdev-check-trace input')).toHaveCSS('width', '24px')
  await expect(panel.locator('rdev-dialog dialog')).toHaveCSS('background-color', 'rgb(255, 254, 247)')
  await expect(panel.locator('rdev-shine [data-size=sm]')).toHaveCSS('min-height', '32px')
  await panel.evaluate(el => el.dataset.rdevMode = 'dark')
  await expect(primary).toHaveCSS('background-color', 'rgb(155, 223, 190)')
  await expect(panel.locator('rdev-dialog dialog')).toHaveCSS('color', 'rgb(250, 248, 237)')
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
  expect(await page.locator('button,a.rdev-button,a.download').evaluateAll(nodes => nodes.filter(el =>
    !el.closest('rdev-roll,rdev-press-button,rdev-shine,rdev-spill,rdev-trace,rdev-segment,rdev-submit,rdev-hold,rdev-canopy,rdev-toast')
  ).map(el => el.outerHTML))).toEqual([])
  expect(await page.locator('.riftroom :is(button,a,input,select,textarea,summary)').evaluateAll(nodes =>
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

test('Riftroom shares the home logo, links, Effects menu and search', async ({page}) => {
  const header = () => page.locator('header').first().evaluate(el => ({
    logo: el.querySelector('.brand').outerHTML,
    links: Array.from(el.querySelectorAll('a'), link => [link.textContent, link.href])
  }))
  await page.goto('/')
  await expect(page.locator('.open-search')).toBeVisible()
  const home = await header()
  await page.goto(url)
  // The theme is hidden for now, so nothing links to it.
  await expect(page.locator('.site-header a[href*=themes], .site-nav a[href*=themes]')).toHaveCount(0)
  expect(await header()).toEqual(home)
  await page.locator('.menu-button').click()
  await expect(page.locator('#menu-panel')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.locator('.open-search').click()
  await expect(page.locator('.palette input')).toBeFocused()
})

test('Get code copies the selected file and includes a clean sheet', async ({page}) => {
  await page.setViewportSize({width:390, height:844})
  await page.goto(url)
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
    value: {writeText(text) { window.copied = text }}
  }))
  await page.getByRole('button', {name:'Get code'}).click()
  const box = page.locator('#codebox')
  const code = box.locator('code')
  const files = {}
  for (const [name, sample] of Object.entries({
    Terminal:'npm install @rdev-studio/styles', 'HTML (CDN)':'cdn.jsdelivr.net',
    'main.js':"import '@rdev-studio/styles/press-button'", 'index.html':'./main.js',
    React:'className="rdev-button"'
  })) {
    await box.locator(`[value="${name}"]`).click()
    await expect(code).toContainText(sample)
    files[name] = await code.textContent()
    await box.locator('[data-copy]').click()
    expect(await page.evaluate(() => window.copied)).toBe(files[name])
  }
  const html = files['index.html']
  expect(files['HTML (CDN)'].split('<body>')[1]).toBe(html.split('<body>')[1])
  expect(html).not.toMatch(/data-demo|style=|part=|data-rdev-ready/)
  const names = [...new Set([...html.matchAll(/<rdev-([\w-]+)/g)].map(m => m[1]))].sort()
  expect([...files['main.js'].matchAll(/import '@rdev-studio\/styles\/([\w-]+)'/g)].map(m => m[1]).sort()).toEqual(names)
  expect([...files['HTML (CDN)'].matchAll(/\/lib\/([\w-]+)\.js/g)].map(m => m[1]).sort()).toEqual(names)
  expect(files.React).toContain('<Tabs')
  expect(files.React).toContain('<Menu')
  const parts = [
    '.rdev-card', '.rdev-field .rdev-control', '.rdev-hint', '.rdev-error',
    '[aria-invalid=true][aria-describedby]', 'textarea', 'rdev-select-motion select',
    '.rdev-choice[type=checkbox]', '.rdev-choice[type=radio]', 'rdev-check-trace',
    'rdev-switch', 'rdev-segment', '.rdev-avatar', '.rdev-badge[data-tone]',
    '.rdev-separator', '.rdev-alert[data-tone]', '.rdev-skeleton', 'rdev-tooltip',
    'rdev-tabs','rdev-menu [data-danger]','rdev-drawer dialog','rdev-canopy .account svg',
    'rdev-progress', 'rdev-fold', 'rdev-dialog dialog', 'rdev-toast',
    'rdev-shine > .rdev-button[data-kind=primary]', 'rdev-spill > [data-kind=secondary]',
    'rdev-roll > [data-kind=ghost]', 'rdev-press-button > [data-kind=danger]',
    'button[data-size=sm]', 'button[disabled]', 'button[data-icon][aria-label]'
  ]
  expect(await page.evaluate(({html, parts}) => {
    const doc = new DOMParser().parseFromString(html, 'text/html')
    return parts.filter(selector => !doc.querySelector(selector))
  }, {html, parts})).toEqual([])
})

test('Riftroom navigation and checked marks follow both palettes', async ({page}) => {
  await page.goto(url)
  await expect(page.locator('.panel rdev-tabs:defined')).toHaveCount(2)
  for (const panel of await page.locator('.panel').all()) {
    const accent = await panel.locator('[data-kind=primary]').first().evaluate(el => getComputedStyle(el).backgroundColor)
    const paper = await panel.locator('.rdev-card').first().evaluate(el => getComputedStyle(el).backgroundColor)
    await expect(panel.locator('[aria-selected=true][role=tab]')).toHaveCSS('color',accent)
    await expect(panel.locator('rdev-drawer dialog')).toHaveCSS('background-color',paper)
    await expect(panel.locator('rdev-canopy header')).toHaveCSS('background-color',paper)
    const check = panel.locator('rdev-check-trace input')
    await check.check()
    await expect(check).toHaveCSS('background-color',accent)
    expect(await check.evaluate(el => getComputedStyle(el,'::before').backgroundColor)).not.toBe(accent)
    await panel.locator('.account').click()
    await expect(panel.locator('rdev-canopy [role=menu]')).toHaveCSS('background-color',paper)
    await page.keyboard.press('Escape')
  }
  expect(await page.locator('body').innerText()).not.toMatch(/[⌄↗☆×↓]|•••/)
})

test('studio projects filter, open and restore locally', async ({page}) => {
  await page.goto(url)
  const studio = page.locator('#studio')
  const row = studio.locator('.project').first()
  await studio.locator('.fav').check()
  await expect(studio.locator('#count')).toHaveText('1 of 7')
  await row.locator('[aria-haspopup=menu]').click()
  await row.locator('[data-details]').click()
  await expect(studio.getByRole('dialog')).toContainText('Aurora drift')
  await page.keyboard.press('Escape')
  await expect(row.locator('[data-open-drawer]')).toBeFocused()
  await row.locator('[aria-haspopup=menu]').click()
  await row.locator('[data-danger]').click()
  await expect(row).toBeHidden()
  await studio.locator('.archived').check()
  await row.locator('[aria-haspopup=menu]').click()
  await row.locator('[data-danger]').click()
  await studio.locator('.archived').uncheck()
  await expect(row).toBeVisible()
})
