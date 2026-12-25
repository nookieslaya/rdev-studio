import {test, expect, go, openCode} from './helpers.js'

// The elements and the look on an empty page, as in someone's own project.
async function put(page, html, names, {look = true} = {}) {
  await page.route(/\/lib\/[\w-]+\.js$/, route => route.fulfill({path:'lib/' + route.request().url().split('/').pop(), contentType:'text/javascript'}))
  await page.route(/\/own\.html/, route => route.fulfill({contentType:'text/html', body:'<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width"><link rel=icon href=data:,><title>Own</title><style>body{margin:0}</style><main>' + html + '</main>'
    + [...names, ...(look ? ['flap'] : [])].map(name => `<script type="module" src="/lib/${name}.js"></script>`).join('')}))
  await page.goto('/own.html')
  for (const name of names) await expect(page.locator('rdev-' + name + ':defined').first()).toBeAttached()
}
const plate = locator => locator.evaluate(node => getComputedStyle(node).getPropertyValue('--plate').trim())
// Every cover ever added is counted, so a turn that is already over still shows.
const countTurns = page => page.evaluate(() => {
  window.turns = 0
  new MutationObserver(list => { for (const {addedNodes} of list) for (const node of addedNodes) if (node.className === 'flap-turn') window.turns++ }).observe(document.body, {childList:true, subtree:true})
})
const turns = page => page.evaluate(() => window.turns)

const label = '<rdev-label look="flap" tone="good">On time</rdev-label>'
const trains = '<rdev-table look="flap" sortable><table><thead><tr><th>Time</th><th>To</th><th>State</th></tr></thead><tbody><tr><td>21:10</td><td>Vienna</td><td><rdev-label tone="good">On time</rdev-label></td></tr><tr><td>21:42</td><td>Prague</td><td><rdev-label tone="bad">Delayed</rdev-label></td></tr></tbody></table></rdev-table>'

test('the arrow of a sortable column sorts too', async ({page}) => {
  await put(page, trains.replace(' look="flap"', ''), ['table', 'label'], {look:false})
  const head = page.locator('th', {hasText:'To'}), box = await head.boundingBox()
  const words = await head.evaluate(th => { const range = new Range(); range.selectNodeContents(th.firstChild); return range.getBoundingClientRect().right })
  await page.mouse.click(words + 13, box.y + box.height / 2)
  await expect(head).toHaveAttribute('aria-sort', 'ascending')
})

test('flap works on one element, on a whole part of the page and not on the rest', async ({page}) => {
  await put(page, label + '<section look="flap coal"><rdev-label id="in">In</rdev-label><div look="plain"><rdev-label id="out">Out</rdev-label></div></section><rdev-label id="alone">Alone</rdev-label>', ['label'])
  await expect.poll(() => plate(page.locator('rdev-label').first())).toBe('#92e4bd')
  await expect(page.locator('#in')).toHaveAttribute('data-flap', '')
  await expect(page.locator('#out')).not.toHaveAttribute('data-flap')
  await expect(page.locator('#alone')).not.toHaveAttribute('data-flap')
  const color = id => page.locator(id).evaluate(node => getComputedStyle(node).getPropertyValue('--rdev-accent').trim())
  expect(await color('#in')).toBe('#ffb454')
  expect(await color('#out')).toBe(await color('#alone'))
})

test('flap follows a changed attribute and elements added later', async ({page}) => {
  await put(page, '<section><rdev-label>One</rdev-label></section>', ['label'])
  const section = page.locator('section'), first = page.locator('rdev-label').first()
  await expect(first).not.toHaveAttribute('data-flap')
  await section.evaluate(node => node.setAttribute('look', 'flap'))
  await expect(first).toHaveAttribute('data-flap', '')
  await section.evaluate(node => node.insertAdjacentHTML('beforeend', '<rdev-label id="late">Late</rdev-label>'))
  await expect(page.locator('#late')).toHaveAttribute('data-flap', '')
  await section.evaluate(node => node.removeAttribute('look'))
  await expect(page.locator('[data-flap]')).toHaveCount(0)
})

test('a changed label turns and ends clean', async ({page}) => {
  await put(page, label, ['label'])
  await expect(page.locator('rdev-label')).toHaveAttribute('data-flap', '')
  await countTurns(page)
  await page.locator('rdev-label').evaluate(node => { node.textContent = 'Boarding'; node.setAttribute('tone', 'warning') })
  await expect.poll(() => turns(page)).toBe(1)
  await expect(page.locator('.flap-turn')).toHaveCount(0)
  await expect(page.locator('rdev-label')).toHaveText('Boarding')
})

test('a sorted table turns its cells and says every word once', async ({page}) => {
  await put(page, trains, ['table', 'label'])
  await expect(page.locator('rdev-table')).toHaveAttribute('data-flap', '')
  await countTurns(page)
  await page.getByRole('button', {name:'Sort by To'}).click()
  await expect.poll(() => turns(page)).toBeGreaterThan(3)
  await expect(page.getByRole('cell', {name:'Prague', exact:true})).toHaveCount(1)
  await expect(page.locator('.flap-turn')).toHaveCount(0)
  await expect(page.locator('tbody tr').first()).toContainText('Prague')
})

test('calendar days, stepper and passcode turn', async ({page}) => {
  await put(page, '<div look="flap"><rdev-calendar><input type="date" aria-label="Day"></rdev-calendar><rdev-stepper><input type="number" aria-label="Seats" value="2" min="0" max="9"></rdev-stepper><rdev-passcode><input aria-label="Code" maxlength="4"></rdev-passcode></div>', ['calendar', 'stepper', 'passcode'])
  await expect(page.locator('rdev-stepper .flap')).toHaveCount(1)
  await expect(page.locator('rdev-passcode .flap')).toHaveCount(4)
  await countTurns(page)
  await page.locator('[data-day]').nth(9).click()
  await expect.poll(() => turns(page)).toBeGreaterThan(0)
  await expect(page.locator('.flap-turn')).toHaveCount(0)
  await page.getByRole('button', {name:/^More/}).click()
  await expect(page.getByLabel('Seats', {exact:true})).toHaveValue('3')
  await expect(page.locator('rdev-stepper .flap')).toHaveText('3')
  await page.getByLabel('Code').fill('48')
  await expect(page.locator('rdev-passcode .flap').first()).toHaveText('4')
})

test('taking the look away leaves the element as it was', async ({page}) => {
  const html = '<rdev-stepper look="flap"><input type="number" aria-label="Seats" value="2"></rdev-stepper><rdev-label look="flap">One</rdev-label>'
  await put(page, html, ['stepper', 'label'])
  await expect(page.locator('rdev-stepper .flaps')).toHaveCount(1)
  const left = await page.evaluate(() => { const hosts = [...document.querySelectorAll('main > *')]; for (const host of hosts) host.remove(); return hosts })
  expect(left).toHaveLength(2)
  await page.evaluate(html => { document.querySelector('main').innerHTML = html }, html)
  await expect(page.locator('rdev-stepper .flaps')).toHaveCount(1)
  // The same node, taken out and put back.
  await page.evaluate(() => { const host = document.querySelector('rdev-stepper'), parent = host.parentNode; host.remove(); parent.append(host) })
  await expect(page.locator('rdev-stepper .flaps')).toHaveCount(1)
  await page.evaluate(() => { for (const host of document.querySelectorAll('[look]')) host.removeAttribute('look') })
  await expect(page.locator('.flaps, [data-flap]')).toHaveCount(0)
})

test('with reduced motion values change at once', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'})
  await put(page, label + trains, ['table', 'label'])
  await expect(page.locator('rdev-table')).toHaveAttribute('data-flap', '')
  await countTurns(page)
  await page.getByRole('button', {name:'Sort by To'}).click()
  await page.locator('rdev-label').first().evaluate(node => { node.textContent = 'Late' })
  await expect(page.locator('tbody tr').first()).toContainText('Prague')
  await expect(page.locator('rdev-label').first()).toHaveText('Late')
  expect(await turns(page)).toBe(0)
})

test('the effect page offers the look and writes it into the code', async ({page}) => {
  await go(page, '/effects/button/')
  const stage = page.locator('.stage'), code = page.locator('#settings-example code')
  await expect(page.locator('#set---rdev-accent')).toBeVisible()
  await expect(code).not.toContainText('look=')
  await page.locator('[name=look]').selectOption('flap')
  await expect(stage.locator('rdev-button').first()).toHaveAttribute('data-flap', '')
  // Flap has its own colors.
  await expect(page.locator('#set---rdev-accent')).toBeHidden()
  await expect(page.locator('[name=look] option')).toHaveCount(2)
  const presets = page.locator('.controls .presets:visible [role=radio]')
  await expect(presets).toHaveText(['Plum', 'Coal', 'Pine'])
  await expect(presets.first()).toHaveAttribute('aria-checked', 'true')
  await expect(page.locator('#Background')).toBeHidden()
  await expect(code).not.toContainText('--rdev-accent')
  for (const technology of ['HTML', 'React', 'Vue', 'Svelte']) {
    await openCode(page, technology)
    await expect(code).toContainText('look="flap"')
    await expect(code).toContainText("import '@rdev-studio/styles/flap'")
  }
  await presets.nth(1).click()
  await expect(code).toContainText('look="flap coal"')
  await expect(page.locator('#count')).toHaveText('Coal')
  await page.keyboard.press('ArrowRight')
  await expect(presets.nth(2)).toBeFocused()
  await expect(code).toContainText('look="flap pine"')
  await expect(page.locator('[name=look]')).toHaveValue('flap')
  await page.locator('[name=look]').selectOption('none')
  await expect(presets).toHaveText(['Block', 'Soft', 'Night'])
  await expect(page.locator('[data-flap]')).toHaveCount(0)
  await expect(code).not.toContainText('flap')
})

test('the chosen tab, page and link can be read on their plates', async ({page}) => {
  await put(page, '<div look="flap"><rdev-tabs><div aria-label="T"><button>One</button><button>Two</button></div><div>1</div><div>2</div></rdev-tabs><rdev-pagination page="2" pages="5"></rdev-pagination><rdev-segment role="group" aria-label="S"><button aria-pressed="true">A</button><button aria-pressed="false">B</button></rdev-segment><rdev-breadcrumbs><ol><li><a href="#a">Home</a></li><li><a href="#b" aria-current="page">Here</a></li></ol></rdev-breadcrumbs></div>', ['tabs', 'pagination', 'segment', 'breadcrumbs'])
  const color = selector => page.locator(selector).first().evaluate(node => getComputedStyle(node).color)
  for (const chosen of ['[role=tab][aria-selected=true]', 'rdev-pagination [aria-current]', 'rdev-segment [aria-pressed=true]']) await expect.poll(() => color(chosen), chosen).toBe('rgb(32, 16, 42)')
  await expect.poll(() => color('rdev-breadcrumbs [aria-current]')).toBe('rgb(251, 243, 255)')
})

test('an open question and a file above the box get a colored plate', async ({page}) => {
  await put(page, '<div look="flap"><rdev-fold><details><summary>Cold?</summary><p>Yes.</p></details><details><summary>Alone?</summary><p>Sure.</p></details></rdev-fold><rdev-file-drop><label>Photo <input type="file"></label></rdev-file-drop></div>', ['fold', 'file-drop'])
  const falls = locator => locator.evaluate(node => { const {opacity, rotate} = getComputedStyle(node, '::after'); return opacity + ' ' + rotate })
  const question = page.locator('summary').first(), box = page.locator('rdev-file-drop')
  await expect(box).toHaveAttribute('data-flap', '')
  await expect.poll(() => falls(question)).toContain('0 x')
  await question.press('Enter')
  await expect.poll(() => falls(question)).toMatch(/^1 (x )?0deg$/)
  await expect.poll(() => question.evaluate(node => getComputedStyle(node).color)).toBe('rgb(32, 16, 42)')
  await expect(page.locator('details').first().locator('p')).toBeVisible()
  await expect.poll(() => falls(box)).toContain('0 x')
  await box.evaluate(node => node.setAttribute('data-file-over', ''))
  await expect.poll(() => falls(box)).toMatch(/^1 (x )?0deg$/)
})

test('a list of commands takes its new height at once when the page loads', async ({page}) => {
  await page.addInitScript(() => {
    window.moves = 0
    document.addEventListener('transitionrun', event => { if (event.propertyName === 'height') window.moves++ }, true)
  })
  const rows = ['One', 'Two', 'Three', 'Four'].map(name => `<button type="button" value="${name}">${name}</button>`).join('')
  await put(page, `<div look="flap"><rdev-command inline><dialog aria-label="Commands"><div><section aria-label="All">${rows}</section></div></dialog></rdev-command></div>`, ['command'])
  const list = page.locator('[role=listbox]'), last = page.getByRole('option').last()
  await expect(page.locator('rdev-command')).toHaveAttribute('data-flap', '')
  // The list has grown to hold the taller rows.
  await expect.poll(async () => { const a = await list.boundingBox(), b = await last.boundingBox(); return a.y + a.height >= b.y + b.height - 1 }).toBe(true)
  expect(await page.evaluate(() => window.moves)).toBe(0)
  await page.getByRole('combobox').fill('One')
  await expect.poll(() => page.evaluate(() => window.moves)).toBeGreaterThan(0)
})

test('a plate leaves a question on its edge and the words stay readable', async ({page}) => {
  await put(page, '<rdev-fold look="flap"><details><summary>Can I take photos?</summary><div><p>Yes.</p></div></details></rdev-fold><p>Below</p>', ['fold'])
  const row = page.locator('summary')
  const now = () => row.evaluate(node => ({ink:getComputedStyle(node).color, rotate:getComputedStyle(node, '::after').rotate}))
  // Turned further than its edge the plate would show again, above the row.
  await expect.poll(async () => (await now()).rotate).toBe('x -90deg')
  const light = 'rgb(251, 243, 255)'
  await expect.poll(async () => (await now()).ink).toBe(light)
  await row.hover()
  await expect.poll(async () => (await now()).rotate).toMatch(/0deg$|^none$/)
  const dark = (await now()).ink
  expect(dark).not.toBe(light)
  // Freeze the first moment of leaving: the plate is still there, so the words are still dark.
  const leaving = page.evaluate(() => new Promise(done => {
    const node = document.querySelector('summary')
    node.addEventListener('pointerleave', () => { const first = getComputedStyle(node).color; done(first) }, {once:true})
  }))
  await page.mouse.move(2, 700)
  expect(await leaving).toBe(dark)
  await expect.poll(async () => (await now()).ink).toBe(light)
})
