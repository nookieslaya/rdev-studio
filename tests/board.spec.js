import {test, expect} from './helpers.js'

const photo = (name, color) => `<img alt="${name}" src="data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200'><rect width='300' height='200' fill='${color}'/></svg>`)}">`
const slides = `<div>${photo('Stage', 'teal')}<h1>Night<br>Swim</h1><time>21:00</time></div><div data-tone="3"><h1>Paper<br>Moth</h1><time>20:30</time></div>`
const put = async (page, html, width = 1000) => {
  await page.route(/\/lib\/[\w-]+\.js$/, route => route.fulfill({path:'lib/' + route.request().url().split('/').pop(), contentType:'text/javascript'}))
  await page.route(/\/own\.html/, route => route.fulfill({contentType:'text/html', body:`<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width"><link rel=icon href=data:,><title>Board</title><div style="width:${width}px;max-width:100%">${html}</div><script type=module src=/lib/board.js></script></html>`}))
  await page.goto('/own.html')
  await expect(page.locator('rdev-board .plate').first()).toBeAttached()
}
// The letters on the plates, row by row.
const rows = board => board.evaluate(host => {
  const box = host.shadowRoot.querySelector('.plates'), columns = Number(box.dataset.columns)
  const letters = [...box.children].map(plate => plate.querySelector('.half b')?.textContent ?? ' ')
  return Array.from({length:letters.length / columns}, (_, i) => letters.slice(i * columns, (i + 1) * columns).join('').trimEnd())
})

test('board puts the words of a slide on plates and turns to the next one', async ({page}) => {
  await put(page, `<rdev-board>${slides}</rdev-board>`)
  const board = page.locator('rdev-board')
  expect(await rows(board)).toEqual(['NIGHT', 'SWIM', '', '       21:00'])
  await expect(page.getByRole('heading')).toHaveText('NightSwim')
  await board.evaluate(host => { host.index = 1 })
  await expect.poll(() => rows(board)).toEqual(['PAPER', 'MOTH', '', '       20:30'])
  await expect(page.getByRole('heading')).toHaveText('PaperMoth')
  await expect(board.locator('.leaf')).toHaveCount(0)
})

test('board wraps words into fewer columns when it is narrow', async ({page}) => {
  await put(page, '<rdev-board rows="2"><div><p>See you<br>Down&shy;stairs</p></div></rdev-board>', 380)
  expect(await rows(page.locator('rdev-board'))).toEqual(['SEE', 'YOU', 'DOWN', 'STAIRS'])
  await page.evaluate(() => { document.querySelector('rdev-board').parentElement.style.width = '900px' })
  await expect.poll(() => rows(page.locator('rdev-board'))).toEqual(['SEE YOU', 'DOWNSTAIRS'])
})

test('board writes a short word in the line and follows its change', async ({page}) => {
  await put(page, '<p>Photos: <rdev-board tone="4">Yes</rdev-board></p>')
  const board = page.locator('rdev-board')
  await expect.poll(() => rows(board)).toEqual(['YES'])
  expect(await page.locator('p').evaluate(node => node.textContent)).toBe('Photos: Yes')
  await board.evaluate(host => { host.textContent = 'Never' })
  await expect.poll(() => rows(board)).toEqual(['NEVER'])
})

test('board turns at once for people who prefer less motion, also when that changes', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'})
  await put(page, `<rdev-board play>${slides}</rdev-board>`)
  const board = page.locator('rdev-board')
  await board.evaluate(host => { host.index = 1 })
  await expect.poll(() => rows(board)).toEqual(['PAPER', 'MOTH', '', '       20:30'])
  await page.emulateMedia({reducedMotion:'no-preference'})
  // Safari tells the page a moment later.
  await page.waitForFunction(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))))
  await board.evaluate(host => { host.index = 0 })
  await expect(board.locator('.leaf').first()).toBeAttached()
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(board.locator('.leaf')).toHaveCount(0)
  expect(await rows(board)).toEqual(['NIGHT', 'SWIM', '', '       21:00'])
})

test('a plate under the pointer turns to a color and back', async ({page}) => {
  await put(page, `<rdev-board play>${slides}</rdev-board>`)
  const board = page.locator('rdev-board'), plate = board.locator('.plate').nth(30)
  const before = await plate.innerHTML()
  await plate.click()
  await expect(plate.locator('.leaf')).toBeAttached()
  await expect.poll(() => plate.innerHTML()).toBe(before)
})

test('board falls back on wrong values and leaves nothing behind', async ({page}) => {
  await put(page, `<rdev-board columns="none" rows="-3" index="9">${slides}</rdev-board>`)
  const board = page.locator('rdev-board')
  expect(await rows(board)).toEqual(['PAPER', 'MOTH', '', '       20:30'])
  expect(await board.evaluate(host => {
    const {parentNode} = host
    host.index = 0
    host.remove()
    const left = host.shadowRoot.querySelectorAll('.leaf').length
    parentNode.append(host)
    return left
  })).toBe(0)
  await expect.poll(() => rows(board)).toEqual(['NIGHT', 'SWIM', '', '       21:00'])
  await expect(board.locator('.plates')).toHaveCount(1)
})
