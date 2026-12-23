import {test, expect} from './helpers.js'

async function put(page, rows, attributes = '') {
  await page.route(/\/lib\/[\w-]+\.js$/, route => route.fulfill({path:'lib/' + route.request().url().split('/').pop(), contentType:'text/javascript'}))
  await page.route(/\/own\.html/, route => route.fulfill({contentType:'text/html', body:`<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width"><link rel=icon href=data:,><title>Own</title><main><rdev-chart ${attributes}><table>${rows}</table></rdev-chart></main><script type="module" src="/lib/chart.js"></script>`}))
  await page.goto('/own.html')
  await expect(page.locator('rdev-chart:defined')).toBeAttached()
}
const head = (...names) => `<thead><tr><th>Month</th>${names.map(name => `<th>${name}</th>`).join('')}</tr></thead>`
const body = rows => `<tbody>${rows.map(([name, ...cells]) => `<tr><th>${name}</th>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>`
const sizes = page => page.locator('.chart-slot b').evaluateAll(marks => marks.map(mark => Number(mark.style.getPropertyValue('--size')).toFixed(3)))
const axis = page => page.locator('.chart-grid span').allTextContents()

test('chart draws bars from the table and shows the table on request', async ({page}) => {
  await put(page, '<caption>Nights sold</caption>' + head('This year', 'Last year') + body([['Jan', 50, 100], ['Feb', 200, 150]]))
  expect(await sizes(page)).toEqual(['0.250', '0.500', '1.000', '0.750'])
  expect(await axis(page)).toEqual(['0', '50', '100', '150', '200'])
  await expect(page.locator('.chart-key span')).toHaveText(['This year', 'Last year'])
  await page.getByRole('button', {name:'Show table'}).click()
  await expect(page.locator('.chart-view')).toBeHidden()
  await page.getByRole('button', {name:'Show chart'}).click()
  await expect(page.locator('.chart-view')).toBeVisible()
})

test('chart puts negative values below zero, with any minus sign', async ({page}) => {
  await put(page, head('Cold') + body([['Mon', '−12 °C'], ['Tue', '-4 °C'], ['Wed', '8 °C']]))
  expect(await axis(page)).toEqual(['−15 °C', '−10 °C', '−5 °C', '0 °C', '5 °C', '10 °C'])
  expect(await sizes(page)).toEqual(['0.480', '0.160', '0.320'])
  const zero = (await page.locator('.chart-grid .zero').boundingBox()).y, bars = page.locator('.chart-slot b')
  await expect(page.locator('.chart-view')).toHaveClass(/seen/)
  await expect.poll(async () => Math.abs((await bars.nth(0).boundingBox()).y - zero)).toBeLessThan(2)
  await expect.poll(async () => { const box = await bars.nth(2).boundingBox(); return Math.abs(box.y + box.height - zero) }).toBeLessThan(2)
})

test('chart reads both ways of writing large numbers', async ({page}) => {
  await put(page, head('Income') + body([['a', '€1.234,50'], ['b', '€1,234.50'], ['c', '€1,234'], ['d', '€2.000.000'], ['e', '12,5'], ['f', '<span>big</span>']]))
  await page.locator('tbody tr').nth(3).evaluate(row => { row.cells[1].textContent = '€2000' })
  await expect.poll(() => sizes(page)).toEqual(['0.617', '0.617', '0.617', '1.000', '0.006', '0.000'])
  expect(await axis(page)).toEqual(['€0', '€500', '€1K', '€1.5K', '€2K'])
  await page.locator('tbody td').last().evaluate(cell => { cell.dataset.value = 1000 })
  await expect.poll(async () => (await sizes(page)).at(-1)).toBe('0.500')
})

test('chart leaves a gap for missing values', async ({page}) => {
  await put(page, '<tr><th>Month</th><th>A</th><th>B</th></tr>' + body([['Jan', 1, 4], ['', 2, ''], ['Mar', 3], ['Apr', 4, 2]]), 'type="line"')
  await expect(page.locator('.chart-view path')).toHaveCount(2)
  const paths = await page.locator('.chart-view path').evaluateAll(all => all.map(path => path.getAttribute('d')))
  expect(paths.join()).not.toContain('NaN')
  expect(paths.map(path => path.split('M').length - 1)).toEqual([2, 1])
  await page.locator('.chart-plot').focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.chart-tip strong')).toHaveText(['2 A', '– B'])
})

test('chart tells the chosen values to screen readers outside the picture', async ({page}) => {
  await put(page, head('This year', 'Last year') + body([['Jan', 5, 6], ['Feb', 7, 8]]))
  const status = page.getByRole('status')
  await page.locator('.chart-plot').hover()
  await expect(page.locator('.chart-tip')).toHaveClass(/on/)
  await expect(status).toHaveText('')
  await page.locator('.chart-plot').focus()
  await page.keyboard.press('End')
  await expect(status).toHaveText('Feb, 7 This year, 8 Last year')
  await expect(page.getByRole('img').getByRole('status')).toHaveCount(0)
})

test('chart without numbers stays a table and draws once they come', async ({page}) => {
  await put(page, head('A') + '<tbody></tbody>')
  await expect(page.locator('.chart-view')).toBeHidden()
  await expect(page.locator('table')).toBeVisible()
  await page.locator('tbody').evaluate(node => { node.innerHTML = '<tr><th>Jan</th><td>3</td></tr>' })
  await expect(page.locator('.chart-view')).toBeVisible()
})

test('chart leaves nothing behind and connects again', async ({page}) => {
  await put(page, head('A') + body([['Jan', 3]]))
  const left = await page.locator('rdev-chart').evaluate(host => {
    const parent = host.parentNode
    host.remove()
    const html = host.outerHTML
    parent.append(host)
    return html
  })
  expect(left).toBe(`<rdev-chart><table>${head('A')}${body([['Jan', 3]])}</table></rdev-chart>`)
  await expect(page.locator('.chart-view')).toHaveCount(1)
  await expect(page.locator('.chart-toggle')).toHaveCount(1)
})

test('chart takes its own words', async ({page}) => {
  await put(page, '<caption>Noce</caption>' + head('Noce') + body([['Sty', 50]]), 'table-label="Pokaż tabelę" chart-label="Pokaż wykres" hint-label="Użyj strzałek."')
  await expect(page.locator('.chart-plot')).toHaveAttribute('aria-label', 'Noce. Użyj strzałek.')
  await page.getByRole('button', {name:'Pokaż tabelę'}).click()
  await expect(page.getByRole('button', {name:'Pokaż wykres'})).toBeVisible()
})

test('the hidden table of a chart takes no room', async ({page}) => {
  await put(page, '<caption>Nights sold</caption>' + head('This year') + body(Array.from({length:60}, (_, index) => ['Week ' + index, index])))
  await expect(page.locator('.chart-view')).toBeVisible()
  expect(await page.locator('table').evaluate(table => table.getBoundingClientRect().height)).toBeLessThan(3)
  await expect(page.getByRole('table', {name:'Nights sold'})).toBeAttached()
})
