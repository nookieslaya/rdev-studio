import {test, expect} from './helpers.js'
import {places} from '../effects/pagination/pagination.js'

// The elements alone on an empty page, as in someone's own project.
async function put(page, html, names, {script = true} = {}) {
  await page.route(/\/lib\/[\w-]+\.js$/, route => route.fulfill({path:'lib/' + route.request().url().split('/').pop(), contentType:'text/javascript'}))
  await page.route(/\/own\.html/, route => route.fulfill({contentType:'text/html', body:'<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width"><link rel=icon href=data:,><title>Own</title><style>body{margin:0}</style><main>' + html + '</main>'
    + (script ? names.map(name => `<script type="module" src="/lib/${name}.js"></script>`).join('') : '')}))
  await page.goto('/own.html')
  if (script) for (const name of names) await expect(page.locator('rdev-' + name + ':defined').first()).toBeAttached()
}
// What the element leaves in your HTML after it is taken out of the page.
const taken = (page, name) => page.evaluate(name => {
  const host = document.querySelector('rdev-' + name)
  host.remove()
  return host.outerHTML
}, name)
const wide = page => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)

const header = '<rdev-header><header><a href="#home">Nordlys</a><nav aria-label="Main"><a href="#trips" aria-current="page">Trips</a><a href="#dates">Dates</a><a href="#prices">Prices</a><a href="#questions">Questions</a><a href="#contact">Contact</a></nav></header></rdev-header><button>After</button>'
test('header moves the links behind a button when they do not fit', async ({page}) => {
  await page.setViewportSize({width:1000, height:700})
  await put(page, header, ['header'])
  const menu = page.getByRole('button', {name:'Menu'}), link = page.getByRole('link', {name:'Dates'})
  await expect(menu).toBeHidden()
  await expect(link).toBeVisible()
  await page.setViewportSize({width:360, height:700})
  await expect(menu).toBeVisible()
  await expect(link).toBeHidden()
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  await menu.click()
  await expect(link).toBeVisible()
  await expect(menu).toHaveAttribute('aria-expanded', 'true')
  expect(await wide(page)).toBeLessThanOrEqual(0)
  await page.keyboard.press('Escape')
  await expect(link).toBeHidden()
  await expect(menu).toBeFocused()
  await menu.press('Enter')
  await link.click()
  await expect(link).toBeHidden()
  await expect(page).toHaveURL(/#dates$/)
  await menu.press('Enter')
  await page.getByRole('button', {name:'After'}).focus()
  await expect(link).toBeHidden()
  await page.setViewportSize({width:1000, height:700})
  await expect(menu).toBeHidden()
  await expect(link).toBeVisible()
})

test('header renames its button and leaves nothing behind', async ({page}) => {
  await page.setViewportSize({width:360, height:700})
  await put(page, header, ['header'])
  await page.locator('rdev-header').evaluate(host => host.setAttribute('menu-label', 'Meny'))
  await expect(page.getByRole('button', {name:'Meny'})).toBeVisible()
  await page.locator('rdev-header').evaluate(host => { const parent = host.parentNode; host.remove(); parent.prepend(host) })
  await expect(page.locator('[data-menu]')).toHaveCount(1)
  expect(await taken(page, 'header')).toBe(header.replace('<rdev-header>', '<rdev-header menu-label="Meny">').replace('<button>After</button>', ''))
})

test('sticky header stays at the top', async ({page}) => {
  await put(page, header.replace('<rdev-header>', '<rdev-header sticky>') + '<div style="height:3000px"></div>', ['header'])
  await page.evaluate(() => scrollTo(0, 900))
  await expect.poll(() => page.locator('rdev-header').evaluate(host => Math.round(host.getBoundingClientRect().top))).toBe(0)
})

test('footer wraps its columns and never widens the page', async ({page}) => {
  await page.setViewportSize({width:1100, height:700})
  await put(page, '<rdev-footer><footer><div><strong>Nordlys</strong><p>Warm boots.</p></div><nav aria-label="Trips"><h2>Trips</h2><ul><li><a href="#a">Lights</a></li></ul></nav><nav aria-label="Help"><h2>Help</h2><ul><li><a href="#b">Contact</a></li></ul></nav><small>Tromsø</small><p data-word aria-hidden="true">Nordlys</p></footer></rdev-footer>', ['footer'])
  const top = name => page.locator(name).evaluate(node => Math.round(node.getBoundingClientRect().top))
  expect(Math.abs(await top('div') - await top('nav >> nth=1'))).toBeLessThan(12)
  await page.setViewportSize({width:320, height:700})
  await expect.poll(async () => await top('nav >> nth=0') - await top('div')).toBeGreaterThan(40)
  expect(await wide(page)).toBeLessThanOrEqual(0)
})

test('grid fits its columns and a wide item never sticks out', async ({page}) => {
  await page.setViewportSize({width:1000, height:700})
  await put(page, '<rdev-grid><p data-wide>1</p><p>2</p><p>3</p></rdev-grid>', ['grid'])
  const width = i => page.locator('p').nth(i).evaluate(node => node.getBoundingClientRect().width)
  await expect.poll(async () => await width(0) / await width(1)).toBeGreaterThan(2)
  await page.setViewportSize({width:320, height:700})
  await expect.poll(async () => await width(0) / await width(1)).toBe(1)
  expect(await wide(page)).toBeLessThanOrEqual(0)
  await page.locator('rdev-grid').evaluate(host => host.style.setProperty('--grid-min', '100px'))
  await expect.poll(async () => await width(0) / await width(1)).toBeGreaterThan(2)
  await page.locator('rdev-grid').evaluate(host => host.removeAttribute('style'))
  expect(await taken(page, 'grid')).toBe('<rdev-grid><p data-wide="">1</p><p>2</p><p>3</p></rdev-grid>')
})

const slides = '<rdev-carousel label="Trips"><ul>' + ['One', 'Two', 'Three', 'Four', 'Five'].map(name => `<li><a href="#${name}">${name}</a></li>`).join('') + '</ul></rdev-carousel>'
test('carousel steps, goes to a place and starts again after the end', async ({page}) => {
  await page.setViewportSize({width:400, height:700})
  await put(page, slides, ['carousel'])
  await expect(page.getByRole('region', {name:'Trips'})).toBeVisible()
  const now = page.locator('[data-places] [aria-current]'), next = page.getByRole('button', {name:'Next'}), left = () => page.locator('ul').evaluate(node => node.scrollLeft)
  await expect(now).toHaveAccessibleName('Go to slide 1')
  await next.click()
  await expect(now).toHaveAccessibleName('Go to slide 2')
  await expect(page.getByRole('status')).toHaveText('2 of 5')
  await page.getByRole('button', {name:'Go to slide 5'}).press('Enter')
  await expect(now).toHaveAccessibleName('Go to slide 5')
  await next.click()
  await expect(now).toHaveAccessibleName('Go to slide 1')
  await expect.poll(left).toBe(0)
  await page.getByRole('button', {name:'Previous'}).click()
  await expect(now).toHaveAccessibleName('Go to slide 5')
  expect(await wide(page)).toBeLessThanOrEqual(0)
})

test('carousel hides its controls when everything fits and follows new slides', async ({page}) => {
  await page.setViewportSize({width:1000, height:700})
  await put(page, '<rdev-carousel><ul><li>One</li><li>Two</li></ul></rdev-carousel>', ['carousel'])
  const next = page.getByRole('button', {name:'Next'}), list = page.locator('ul')
  await expect(next).toBeHidden()
  await expect(list).not.toHaveAttribute('tabindex')
  await list.evaluate(node => { for (let i = 0; i < 6; i++) node.append(Object.assign(document.createElement('li'), {textContent:'More'})) })
  await expect(next).toBeVisible()
  await expect(page.locator('[data-places] button')).toHaveCount(8)
  // Nothing inside can take focus, so the row itself does.
  await expect(list).toHaveAttribute('tabindex', '0')
  await list.evaluate(node => { while (node.children.length > 2) node.lastChild.remove() })
  await expect(next).toBeHidden()
  expect(await taken(page, 'carousel')).toBe('<rdev-carousel><ul><li>One</li><li>Two</li></ul></rdev-carousel>')
})

const row = (name, day, price) => `<tr><th scope="row">${name}</th><td data-value="${day}">Day</td><td data-number>${price}</td></tr>`
const table = (names = 'sortable stack') => `<rdev-table ${names}><table><caption>Trips</caption><thead><tr><th scope="col">Trip</th><th scope="col">Leaves</th><th scope="col" data-number>Price</th></tr></thead><tbody>${row('Lights', '2027-02-12', '€1,840')}${row('cabin', '2027-03-05', '€310')}${row('Ålesund', '2027-01-22', '')}${row('Desert', '2026-12-30', '€990.50')}</tbody></table></rdev-table>`
test('table sorts words, dates and numbers and tells which way', async ({page}) => {
  await put(page, table(), ['table'])
  const order = () => page.locator('tbody th').allTextContents(), head = name => page.getByRole('columnheader', {name})
  await page.getByRole('button', {name:'Sort by Trip'}).click()
  expect(await order()).toEqual(['Ålesund', 'cabin', 'Desert', 'Lights'])
  await expect(head('Trip')).toHaveAttribute('aria-sort', 'ascending')
  const price = page.getByRole('button', {name:'Sort by Price'})
  await price.press('Enter')
  expect(await order()).toEqual(['cabin', 'Desert', 'Lights', 'Ålesund'])
  await price.press('Enter')
  expect(await order()).toEqual(['Lights', 'Desert', 'cabin', 'Ålesund'])
  await expect(head('Price')).toHaveAttribute('aria-sort', 'descending')
  await expect(head('Trip')).not.toHaveAttribute('aria-sort')
  await page.getByRole('button', {name:'Sort by Leaves'}).click()
  expect(await order()).toEqual(['Desert', 'Ålesund', 'Lights', 'cabin'])
})

test('a cancelled sort leaves the rows to the page', async ({page}) => {
  await put(page, table(), ['table'])
  await page.locator('rdev-table').evaluate(host => host.addEventListener('sort', event => { event.preventDefault(); window.asked = event.detail }))
  await page.getByRole('button', {name:'Sort by Price'}).click()
  expect(await page.evaluate(() => window.asked)).toEqual({column:2, name:'Price', direction:'ascending'})
  expect(await page.locator('tbody th').allTextContents()).toEqual(['Lights', 'cabin', 'Ålesund', 'Desert'])
  await expect(page.getByRole('columnheader', {name:'Price'})).toHaveAttribute('aria-sort', 'ascending')
})

test('table becomes cards or scrolls on a narrow screen and stays a table', async ({page}) => {
  await page.setViewportSize({width:360, height:700})
  await put(page, table('stack'), ['table'])
  await expect(page.getByRole('cell', {name:'€310'})).toHaveAttribute('data-label', 'Price')
  await expect(page.getByRole('rowheader', {name:'cabin'})).toBeVisible()
  const cells = await page.locator('tbody tr').first().locator('td').evaluateAll(all => all.map(cell => cell.getBoundingClientRect().top))
  expect(cells[1]).toBeGreaterThan(cells[0])
  expect(await wide(page)).toBeLessThanOrEqual(0)
  expect(await taken(page, 'table')).toBe(table('stack').replace('stack', 'stack=""').replaceAll('data-number>', 'data-number="">'))
  await put(page, table('').replaceAll('Day', 'A_long_day_without_a_space'), ['table'])
  await page.setViewportSize({width:260, height:700})
  await expect(page.getByRole('region', {name:'Trips'})).toHaveAttribute('tabindex', '0')
  expect(await wide(page)).toBeLessThanOrEqual(0)
})

const path = '<rdev-breadcrumbs><nav aria-label="Path"><ol>' + ['Nordlys', 'Trips to the north', 'Norway and Finland', 'Winter 2027', 'Lights'].map((name, i, all) => `<li><a href="#${i}"${i === all.length - 1 ? ' aria-current="page"' : ''}>${name}</a></li>`).join('') + '</ol></nav></rdev-breadcrumbs>'
test('breadcrumbs hide the middle when it does not fit and show it again', async ({page}) => {
  await page.setViewportSize({width:1000, height:700})
  await put(page, path, ['breadcrumbs'])
  const more = page.getByRole('button', {name:/more/}), hidden = page.getByRole('link', {name:'Trips to the north'})
  await expect(more).toBeHidden()
  await page.setViewportSize({width:340, height:700})
  await expect(more).toHaveAccessibleName('Show 2 more')
  await expect(hidden).toBeHidden()
  await expect(page.getByRole('link', {name:'Winter 2027'})).toBeVisible()
  await page.setViewportSize({width:230, height:700})
  await expect(more).toHaveAccessibleName('Show 3 more')
  await more.press('Enter')
  await expect(hidden).toBeFocused()
  await expect(more).toBeHidden()
  expect(await wide(page)).toBeLessThanOrEqual(0)
  expect(await taken(page, 'breadcrumbs')).toBe(path)
})

test('pagination always keeps the same number of places', () => {
  for (const short of [false, true]) {
    const sizes = new Set(Array.from({length:40}, (_, i) => places(i + 1, 40, short).length))
    expect([...sizes]).toEqual([short ? 5 : 7])
  }
  expect(places(1, 1)).toEqual([1])
  expect(places(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
  expect(places(20, 40)).toEqual([1, 0, 19, 20, 21, 0, 40])
})

test('pagination changes the page, keeps focus and stops at the ends', async ({page}) => {
  await put(page, '<rdev-pagination page="2" pages="24"><a href="?page=3">Next page</a></rdev-pagination>', ['pagination'])
  const host = page.locator('rdev-pagination'), now = page.locator('[aria-current=page]')
  await expect(page.getByRole('link')).toHaveCount(0)
  await host.evaluate(node => { window.seen = []; node.addEventListener('change', event => window.seen.push(event.detail.page)) })
  const back = page.getByRole('button', {name:'Previous page'})
  await back.press('Enter')
  await expect(now).toHaveText('1')
  await expect(back).toHaveAttribute('aria-disabled', 'true')
  await expect(now).toBeFocused()
  await page.getByRole('button', {name:'Page 24'}).press('Enter')
  await expect(now).toHaveText('24')
  await expect(host).toHaveAttribute('page', '24')
  expect(await page.evaluate(() => window.seen)).toEqual([1, 24])
  await host.evaluate(node => node.addEventListener('change', event => event.preventDefault()))
  await host.evaluate(node => { node.setAttribute('pages', 'many'); node.setAttribute('page', '-4') })
  await expect(now).toHaveText('1')
  await expect(page.locator('ol > li')).toHaveCount(3)
  expect(await taken(page, 'pagination')).toBe('<rdev-pagination page="-4" pages="many"><a href="?page=3">Next page</a></rdev-pagination>')
})

test('pagination with addresses makes links', async ({page}) => {
  await page.setViewportSize({width:320, height:700})
  await put(page, '<rdev-pagination page="5" pages="24" href="?page={page}"></rdev-pagination>', ['pagination'])
  expect(await wide(page)).toBeLessThanOrEqual(0)
  await expect(page.getByRole('link', {name:'Next page'})).toHaveAttribute('href', '?page=6')
  await page.getByRole('link', {name:'Page 24'}).click()
  await expect(page).toHaveURL(/\?page=24$/)
})

test('skeleton hides its content while loading and gives it back', async ({page}) => {
  await put(page, '<rdev-skeleton loading label="Loading trips" done-label="Trips ready"><article><h3></h3><p></p><button>Book</button></article></rdev-skeleton>', ['skeleton'])
  const host = page.locator('rdev-skeleton'), status = page.getByRole('status')
  await expect(status).toHaveText('Loading trips')
  await expect(host).toHaveAttribute('aria-busy', 'true')
  await expect(page.getByRole('button', {name:'Book'})).toHaveCount(0)
  // Empty text still has the size of text.
  expect(await page.locator('p').evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThan(20)
  await host.evaluate(node => node.removeAttribute('loading'))
  await expect(page.getByRole('button', {name:'Book'})).toBeEnabled()
  await expect(status).toHaveText('Trips ready')
  await expect(host).not.toHaveAttribute('aria-busy')
  await host.evaluate(node => node.toggleAttribute('loading', true))
  await expect(page.getByRole('button', {name:'Book'})).toHaveCount(0)
  expect(await taken(page, 'skeleton')).not.toMatch(/inert|aria-|data-moves|status/)
})

test('skeleton stands still off screen and with reduced motion', async ({page}) => {
  await put(page, '<rdev-skeleton loading><p>Text</p></rdev-skeleton><div style="height:3000px"></div>', ['skeleton'])
  const moving = () => page.locator('p').evaluate(node => node.getAnimations().length)
  await expect.poll(moving).toBe(1)
  await page.evaluate(() => scrollTo(0, 2500))
  await expect.poll(moving).toBe(0)
  await page.evaluate(() => scrollTo(0, 0))
  await expect.poll(moving).toBe(1)
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect.poll(moving).toBe(0)
})

test('empty state draws a picture unless it gets one', async ({page}) => {
  await put(page, '<rdev-empty kind="search"><h2>No trips</h2><p>Come back later.</p></rdev-empty><rdev-empty><svg width="40" height="40"></svg><h2>Own</h2></rdev-empty>', ['empty'])
  const drawn = i => page.locator('rdev-empty').nth(i).evaluate(node => getComputedStyle(node, '::before').content)
  expect(await drawn(0)).not.toBe('none')
  expect(await drawn(1)).toBe('none')
})

test('page parts are readable without the script', async ({page}) => {
  await put(page, header + path + table() + '<rdev-pagination page="2" pages="9"><a href="?page=3">Next page</a></rdev-pagination>', ['header'], {script:false})
  for (const name of ['Dates', 'Winter 2027', 'Next page']) await expect(page.getByRole('link', {name})).toBeVisible()
  await expect(page.getByRole('cell', {name:'€310'})).toBeVisible()
})

test('older elements take the shared colors once they are set', async ({page}) => {
  await put(page, '<style>.own{--rdev-paper:rgb(1, 2, 3);--rdev-ink:rgb(200, 210, 220);--rdev-accent:rgb(9, 90, 9);--rdev-radius:3px}</style><div class="own"><rdev-segment><button aria-pressed="true">A</button><button aria-pressed="false">B</button></rdev-segment><rdev-menu><button type="button">Actions</button><div hidden><button type="button">Copy</button></div></rdev-menu></div>', ['segment', 'menu'])
  await expect(page.locator('.segment-pill')).toHaveCSS('background-color', 'rgb(9, 90, 9)')
  await expect(page.locator('rdev-segment')).toHaveCSS('border-radius', '3px')
  await page.getByRole('button', {name:'Actions'}).click()
  const list = page.locator('rdev-menu > div')
  await expect(list).toHaveCSS('background-color', 'rgb(1, 2, 3)')
  await expect(list).toHaveCSS('color', 'rgb(200, 210, 220)')
  await expect(list).toHaveCSS('border-radius', '3px')
})
