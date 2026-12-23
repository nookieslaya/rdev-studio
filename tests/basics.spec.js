import {test, expect, go} from './helpers.js'
import {retired} from '../site/catalog.js'

// The elements alone on an empty page, as in someone's own project.
async function put(page, html, names = ['field']) {
  await page.route(/\/lib\/[\w-]+\.js$/, route => route.fulfill({path:'lib/' + route.request().url().split('/').pop(), contentType:'text/javascript'}))
  await page.route('**/own.html', route => route.fulfill({contentType:'text/html', body:'<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width"><link rel=icon href=data:,><title>Own</title><main>' + html + '</main>'
    + names.map(name => `<script type="module" src="/lib/${name}.js"></script>`).join('')}))
  await page.goto('/own.html')
  for (const name of names) await expect(page.locator('rdev-' + name + ':defined').first()).toBeVisible()
}
const email = '<form><rdev-field><label>Email</label><input type="email" name="email" required aria-describedby="more"><p data-hint>Only for this booking.</p><p data-error>Enter an address.</p></rdev-field><span id="more">More</span><button>Send</button><button type="reset">Clear</button></form>'

test('field shows its error only after a mistake and names it', async ({page}) => {
  await put(page, email)
  const field = page.getByLabel('Email'), error = page.locator('[data-error]')
  await expect(field).toHaveAccessibleDescription('More Only for this booking.')
  await field.pressSequentially('ola')
  await expect(error).toBeHidden()
  await page.getByRole('button', {name:'Send'}).focus()
  await expect(error).toBeVisible()
  await expect(page.locator('[data-hint]')).toBeHidden()
  await expect(field).toHaveAttribute('aria-invalid', 'true')
  await expect(field).toHaveAccessibleDescription('More Enter an address.')
  await field.fill('ola@example.com')
  await field.blur()
  await expect(error).toBeHidden()
  await expect(field).not.toHaveAttribute('aria-invalid')
  await expect(field).toHaveAccessibleDescription('More Only for this booking.')
})

test('sending an empty form marks the field and a reset clears it', async ({page}) => {
  await put(page, email)
  const field = page.getByLabel('Email')
  await page.getByRole('button', {name:'Send'}).click()
  await expect(field).toHaveAttribute('aria-invalid', 'true')
  await expect(field).toBeFocused()
  // Closing its own message, Firefox can swallow a click, so the keyboard is used here.
  await page.getByRole('button', {name:'Clear'}).press('Enter')
  await expect(field).not.toHaveAttribute('aria-invalid')
  await expect(page.locator('[data-error]')).toBeHidden()
})

test('an error set by the page stays until the page takes it away', async ({page}) => {
  await put(page, email)
  const field = page.getByLabel('Email'), error = page.locator('[data-error]')
  await field.evaluate(input => input.setAttribute('aria-invalid', 'true'))
  await expect(error).toBeVisible()
  await expect(field).toHaveAccessibleDescription('More Enter an address.')
  await field.fill('ola@example.com')
  await field.blur()
  await expect(error).toBeVisible()
  await field.evaluate(input => input.removeAttribute('aria-invalid'))
  await expect(error).toBeHidden()
  await expect(field).toHaveAccessibleDescription('More Only for this booking.')
})

test('moving and removing a field leaves nothing of ours behind', async ({page}) => {
  await put(page, email)
  await page.getByRole('button', {name:'Send'}).click()
  await expect(page.locator('input')).toHaveAttribute('aria-invalid', 'true')
  const left = await page.evaluate(() => {
    const host = document.querySelector('rdev-field')
    host.remove()
    return host.querySelector('input').hasAttribute('aria-invalid')
  })
  expect(left).toBe(false)
  await page.evaluate(() => {
    const form = document.querySelector('form')
    form.insertAdjacentHTML('afterbegin', '<rdev-field><label>City</label><input required><p data-error>Enter a city.</p></rdev-field>')
  })
  // With the keyboard for the same reason as above.
  await page.getByLabel('City').press('Enter')
  await expect(page.locator('[data-error]')).toBeVisible()
})

test('a required choice shows its message and works from the keyboard', async ({page}) => {
  await put(page, '<form><rdev-choice><label><input type="checkbox" required><span>I have read what to pack</span></label><p data-error>Tick this first.</p></rdev-choice><button>Send</button></form>', ['choice'])
  await page.getByRole('button', {name:'Send'}).click()
  const box = page.getByRole('checkbox')
  await expect(page.locator('[data-error]')).toBeVisible()
  await expect(box).toHaveAccessibleDescription('Tick this first.')
  await box.press('Space')
  await expect(box).toBeChecked()
  await expect(page.locator('[data-error]')).toBeHidden()
})

test('a card is one link and fills under focus', async ({page}) => {
  await put(page, '<rdev-card style="width:300px;--rdev-duration:0ms"><img src="/photos/aurora.webp" alt=""><div><h3><a href="#trip">Northern lights</a></h3><p>Three nights.</p></div></rdev-card>', ['card'])
  await page.locator('rdev-card').click({position:{x:20, y:20}})
  await expect(page).toHaveURL(/#trip$/)
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link')).toHaveCount(1)
})

test('buttons keep their states and still look with reduced motion', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'})
  await put(page, '<rdev-button><button aria-busy="true">Saving</button></rdev-button><rdev-button kind="nonsense" size="huge"><button>Save</button></rdev-button><rdev-button><button>Save</button></rdev-button>', ['button'])
  await expect(page.locator('button').first()).toHaveCSS('transition-property', 'none')
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  // Unknown values look like the default.
  const look = index => page.locator('button').nth(index).evaluate(button => { const {backgroundColor, minHeight, color} = getComputedStyle(button); return {backgroundColor, minHeight, color} })
  expect(await look(1)).toEqual(await look(2))
})

test('a hidden alert stays hidden', async ({page}) => {
  await put(page, '<rdev-alert tone="good"><strong>Saved</strong><p>Done.</p></rdev-alert><rdev-alert id="later" hidden><p>Later</p></rdev-alert>', ['alert'])
  await expect(page.locator('#later')).toBeHidden()
})

test('old addresses lead to the elements that replaced them', async ({page}) => {
  for (const [slug, {now}] of Object.entries(retired)) {
    await go(page, '/effects/' + slug + '/')
    await expect(page).toHaveURL('/effects/' + now + '/')
  }
})

test('the older elements still work', async ({page}) => {
  await put(page, '<label>City <rdev-field-note message="Enter a city."><input required></rdev-field-note></label><label><rdev-check-trace><input type="checkbox"></rdev-check-trace> Grid</label><rdev-select-motion><select aria-label="Format"><option>WebP</option><option>PNG</option></select></rdev-select-motion>', ['field-note', 'check-trace', 'select-motion'])
  await page.getByRole('textbox').focus()
  await page.getByRole('checkbox').check()
  await expect(page.locator('.rdev-field-note-message')).toHaveText('Enter a city.')
  await page.getByRole('combobox').selectOption('PNG')
  await expect(page.getByRole('combobox')).toHaveValue('PNG')
})
