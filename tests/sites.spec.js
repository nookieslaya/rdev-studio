import { test, expect, go, openCode } from './helpers.js'

const drawn = async (page, kind, layout) => {
  await page.goto(`/frame/?section=${kind}&layout=${layout}`)
  await expect(page.locator('body > div > .site')).toBeVisible()
}
const price = (page) => page.locator('.book rdev-counter')

test('links inside the preview turn the page, the code and the address', async ({ page }) => {
  await go(page, '/effects/company/')
  const frame = page.frameLocator('.section-frame')
  await frame.locator('.night').getByRole('tab', { name: 'Northern lights' }).press('ArrowRight')
  // The preview is scaled down, so the keyboard is surer than the mouse.
  await frame.getByRole('link', { name: 'See this trip' }).press('Enter')
  await expect(frame.locator('.cover h1')).toHaveText('Two nights by the stove')
  await expect(page.locator('.layouts [aria-pressed=true]')).toHaveText('Cabin weekend')
  await expect(page).toHaveURL(/layout=weekend/)
  await openCode(page, 'React')
  await expect(page.locator('#settings-example')).toContainText('export default function Page()')
  await page.locator('[data-action=preset2]').click()
  await expect(page.locator('#settings-example')).toContainText('color-scheme: dark')
  await expect(frame.locator('.cover h1')).toHaveText('Two nights by the stove')
})

test('the room picked in the prices goes along to the trip', async ({ page }) => {
  await drawn(page, 'company', 'home')
  await page.locator('.plans').getByRole('button', { name: 'Own room' }).click()
  await page.getByRole('link', { name: 'Choose long winter' }).click()
  await expect(page.locator('.cover h1')).toHaveText('Five nights, two places')
  await expect(page.getByLabel(/Own room/)).toBeChecked()
  await expect(price(page)).toHaveAttribute('value', '3040')
})

test('the price of a trip follows people, room and nights', async ({ page }) => {
  await drawn(page, 'company', 'lights')
  await page.locator('#people').fill('3')
  await page.getByText('Own room').click()
  await expect(price(page)).toHaveAttribute('value', '2940')
  await page.locator('.book [name=to]').evaluate((input) => {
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
  const things = page.locator('.goods li:visible')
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
  await page.locator('.goods a[href="product.html?p=tent"]').click()
  await expect(page.locator('.buy h1')).toHaveText('Snowfield tent')
  await page.getByText('Three people').click()
  await expect(page.locator('.cost')).toHaveAttribute('value', '510')
  await expect(page.locator('.facts')).toContainText('3.4 kg')
  await page.getByRole('button', { name: 'Put in the bag' }).click()
  const bag = page.getByRole('dialog', { name: 'Your bag' })
  await expect(bag.locator('.line')).toHaveCount(1)
  await expect(bag.locator('.total output')).toHaveText('€510')
  await bag.getByRole('button', { name: 'Keep looking' }).click()
  await page.locator('.more a[href="product.html?p=canoe"]').click()
  await expect(page.locator('.buy h1')).toHaveText('Lake canoe')
  await expect(page.locator('.more li:visible')).toHaveCount(3)
  await expect(page.locator('.count')).toHaveText('1')
  await page.locator('[data-open-drawer]').click()
  await bag.getByRole('button', { name: 'Remove Snowfield tent' }).click()
  await expect(bag.getByText('Your bag is empty')).toBeVisible()
})

test('a solved problem can be undone', async ({ page }) => {
  await drawn(page, 'app', 'tonight')
  const lake = page.locator('.groups li').filter({ hasText: 'Lake' }).locator('rdev-label')
  const before = await lake.textContent()
  await page.getByRole('button', { name: 'Give it to Erik' }).click()
  await expect(lake).toHaveText('Ready')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(lake).toHaveText(before)
  await expect(page.getByRole('button', { name: 'Give it to Erik' })).toBeVisible()
  await page.getByRole('button', { name: 'Income' }).click()
  await expect(page.locator('.nights .chart-grid')).toContainText('€')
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
  await expect(page.locator('.desk > rdev-empty')).toBeVisible()
})

test('settings say that they were saved', async ({ page }) => {
  await drawn(page, 'app', 'settings')
  await page.locator('.settings button[type=submit]').click()
  await expect(page.getByText('Settings saved').first()).toBeVisible()
})

// Vue and other libraries set properties, and `prefix` is read-only on ordinary elements.
test('the counter takes its prefix as a property', async ({ page }) => {
  await drawn(page, 'shop', 'product')
  const cost = page.locator('.cost')
  await cost.evaluate((counter) => { counter.prefix = '$' })
  await expect(cost).toHaveAttribute('prefix', '$')
  await expect(cost.locator('#read')).toHaveText('$420')
})
