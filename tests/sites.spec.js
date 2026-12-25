import { test, expect, go, openCode } from './helpers.js'

const drawn = async (page, kind, layout) => {
  await page.goto(`/frame/?section=${kind}&layout=${layout}`)
  await expect(page.locator('body > div > :is(rdev-company, rdev-shop, rdev-desk)')).toBeVisible()
}
const price = (page) => page.locator('form p rdev-counter')

// A slow photo keeps the frame loading: links have to work anyway.
test('links inside the preview turn the page, the code and the address', async ({ page }) => {
  await page.route('**/photos/mug.webp', () => {})
  await go(page, '/effects/company/')
  const frame = page.frameLocator('.section-frame')
  await frame.locator('rdev-heroes').getByRole('tab', { name: 'Northern lights' }).press('ArrowRight')
  // The preview is scaled down, so the keyboard is surer than the mouse.
  await frame.getByRole('link', { name: 'See this trip' }).press('Enter')
  await expect(frame.locator('main h1')).toHaveText('Two nights by the stove')
  await expect(page.locator('.layouts [aria-pressed=true]')).toHaveText('Cabin weekend')
  await expect(page).toHaveURL(/layout=weekend/)
  await openCode(page, 'React')
  await expect(page.locator('#settings-example')).toContainText('export default function Page()')
  await page.locator('[data-action=preset2]').click()
  await expect(page.locator('#settings-example')).toContainText("colorScheme: 'dark'")
  await expect(frame.locator('main h1')).toHaveText('Two nights by the stove')
})

test('the room picked in the prices goes along to the trip', async ({ page }) => {
  await drawn(page, 'company', 'home')
  await page.locator('rdev-pricing').getByRole('button', { name: 'Own room' }).click()
  await page.getByRole('link', { name: 'Choose long winter' }).click()
  await expect(page.locator('main h1')).toHaveText('Five nights, two places')
  await expect(page.getByLabel(/Own room/)).toBeChecked()
  await expect(price(page)).toHaveAttribute('value', '3040')
})

test('the price of a trip follows people, room and nights', async ({ page }) => {
  await drawn(page, 'company', 'lights')
  await page.locator('#people').fill('3')
  await page.getByText('Own room').click()
  await expect(price(page)).toHaveAttribute('value', '2940')
  await page.locator('form [name=to]').evaluate((input) => {
    input.value = '2027-02-17'
    input.dispatchEvent(new Event('change', { bubbles: true }))
  })
  await expect(price(page)).toHaveAttribute('value', '4020')
})

test('asking for a call goes to the phone field', async ({ page }) => {
  await drawn(page, 'company', 'contact')
  await page.getByRole('link', { name: 'Ask Ida to call you' }).click()
  await expect(page.locator('#phone')).toBeFocused()
})

test('the shop filters its things and shows an empty state', async ({ page }) => {
  await drawn(page, 'shop', 'shop')
  const things = page.locator('main > ul > li:visible')
  await expect(things).toHaveCount(7)
  await page.getByRole('button', { name: 'By the fire' }).click()
  await expect(things).toHaveCount(3)
  await page.locator('#limit').fill('10')
  await expect(page.locator('main > rdev-empty')).toBeVisible()
  await page.getByRole('button', { name: 'Show everything' }).click()
  await expect(things).toHaveCount(7)
})

test('a kind changes the price, and the bag keeps it from page to page', async ({ page }) => {
  await drawn(page, 'shop', 'shop')
  await page.locator('main > ul a[href="product.html?p=tent"]').click()
  await expect(page.locator('main h1')).toHaveText('Snowfield tent')
  await page.getByText('Three people').click()
  await expect(page.locator('main h1 ~ rdev-counter')).toHaveAttribute('value', '510')
  await expect(page.locator('main dl')).toContainText('3.4 kg')
  await page.getByRole('button', { name: 'Put in the bag' }).click()
  const bag = page.getByRole('dialog', { name: 'Your bag' })
  await expect(bag.locator('h2 + div > div')).toHaveCount(1)
  await expect(bag.locator('output')).toHaveText('€510')
  await bag.getByRole('button', { name: 'Keep looking' }).click()
  await page.locator('main + section a[href="product.html?p=canoe"]').click()
  await expect(page.locator('main h1')).toHaveText('Lake canoe')
  await expect(page.locator('main + section li:visible')).toHaveCount(3)
  await expect(page.locator('[data-open-drawer] span')).toHaveText('1')
  await page.locator('[data-open-drawer]').click()
  await bag.getByRole('button', { name: 'Remove Snowfield tent' }).click()
  await expect(bag.getByText('Your bag is empty')).toBeVisible()
})

test('a solved problem can be undone', async ({ page }) => {
  await drawn(page, 'app', 'tonight')
  const lake = page.locator('main ol > li').filter({ hasText: 'Lake' }).locator('rdev-label')
  const before = await lake.textContent()
  await page.getByRole('button', { name: 'Give it to Erik' }).click()
  await expect(lake).toHaveText('Ready')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(lake).toHaveText(before)
  await expect(page.getByRole('button', { name: 'Give it to Erik' })).toBeVisible()
  await page.getByRole('button', { name: 'Income' }).click()
  await expect(page.locator('main > section .chart-grid')).toContainText('€')
})

test('a booking is found, confirmed and brought back', async ({ page }) => {
  await drawn(page, 'app', 'bookings')
  const rows = page.locator('tbody tr:visible')
  await page.locator('#q').fill('ada')
  await expect(rows).toHaveCount(1)
  const state = rows.locator('rdev-label'), before = await state.textContent()
  await page.getByRole('button', { name: 'Ada Kowal' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Confirm', exact: true }).click()
  await expect(state).toHaveText('Confirmed')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(state).toHaveText(before)
  await page.locator('#q').fill('nobody')
  await expect(page.locator('main > rdev-empty')).toBeVisible()
})

test('settings say that they were saved', async ({ page }) => {
  await drawn(page, 'app', 'settings')
  await page.locator('main form button[type=submit]').click()
  await expect(page.getByText('Settings saved').first()).toBeVisible()
})

// Vue and other libraries set properties, and `prefix` is read-only on ordinary elements.
test('the counter takes its prefix as a property', async ({ page }) => {
  await drawn(page, 'shop', 'product')
  const cost = page.locator('main h1 ~ rdev-counter')
  await cost.evaluate((counter) => { counter.prefix = '$' })
  await expect(cost).toHaveAttribute('prefix', '$')
  await expect(cost.locator('#read')).toHaveText('$420')
})

// Frameworks take a page out and put it back: switches return to their first choice, and all else has to follow.
const again = (page, name) => page.locator(name).first().evaluate((node) => { const { parentNode, nextSibling } = node; node.remove(); parentNode.insertBefore(node, nextSibling) })

test('a page put back starts from its first choices', async ({ page }) => {
  await drawn(page, 'company', 'home')
  await page.getByRole('tab', { name: 'Cabin weekend' }).click()
  await page.getByRole('button', { name: 'Own room' }).click()
  const trip = page.getByRole('link', { name: 'See this trip' }), winter = page.getByRole('link', { name: 'Choose long winter' })
  await expect(trip).toHaveAttribute('href', 'weekend.html')
  await expect(winter).toHaveAttribute('href', 'winter.html?room=own#book')
  await again(page, 'rdev-company')
  await expect(page.getByRole('tab', { name: 'Northern lights' })).toHaveAttribute('aria-selected', 'true')
  await expect(trip).toHaveAttribute('href', 'lights.html')
  await expect(winter).toHaveAttribute('href', 'winter.html#book')

  await drawn(page, 'shop', 'shop')
  await page.getByRole('button', { name: 'By the fire' }).click()
  await expect(page.locator('main > ul > li:visible')).toHaveCount(3)
  await again(page, 'rdev-shop')
  await expect(page.getByRole('button', { name: 'Everything', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('main > ul > li:visible')).toHaveCount(7)

  await drawn(page, 'app', 'bookings')
  await page.getByRole('button', { name: 'Waiting', exact: true }).click()
  await expect(page.locator('tbody tr:visible')).not.toHaveCount(12)
  await again(page, 'rdev-desk')
  await expect(page.locator('tbody tr:visible')).toHaveCount(12)

  await drawn(page, 'app', 'tonight')
  const cell = page.locator('main > section table td').first()
  const nights = await cell.textContent()
  await page.getByRole('button', { name: 'Income' }).click()
  await expect(cell).toContainText('€')
  await again(page, 'rdev-desk')
  await expect(cell).toHaveText(nights)
  await page.getByRole('button', { name: 'Income' }).click()
  await expect(cell).toHaveText('€' + (Number(nights) * 280).toLocaleString('en'))
})
