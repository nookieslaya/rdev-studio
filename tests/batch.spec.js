import { test, expect, go } from './helpers.js'

async function open(page, name) {
  await go(page, '/effects/' + name + '/')
  const el = page.locator('.stage rdev-' + name)
  await expect(el).toBeVisible()
  await el.evaluate((node) => {
    const parent = node.parentNode
    node.remove()
    parent.append(node)
  })
  return el
}

test('Stack springs back, throws and drains the keyboard queue in order', async ({ page }) => {
  const el = await open(page, 'stack')
  const status = el.getByRole('status')
  const button = el.getByRole('button', { name: 'Next card' })
  const first = el.locator('img').first()
  const rest = await first.evaluate((e) => e.style.transform)
  const drag = async (ratio) => {
    const { x, y, width, height } = await el.boundingBox()
    await page.mouse.move(x + width / 2, y + height / 2)
    await page.mouse.down()
    await page.mouse.move(x + width * (0.5 + ratio), y + height / 2)
    expect(await first.evaluate((e) => e.style.transform)).not.toBe(rest)
    await page.mouse.up()
  }
  await drag(0.1)
  await expect.poll(() => first.evaluate((e) => e.style.transform)).toBe(rest)
  await expect(status).toHaveText('Card 1 of 5. Hot air balloons')
  await drag(0.4)
  await expect(status).toHaveText('Card 2 of 5. Jellyfish')
  await el.evaluate((e) => {
    const live = e.shadowRoot.querySelector('[role=status]')
    e.order = []
    new MutationObserver(() => e.order.push(live.textContent[5])).observe(live, { childList: true })
  })
  for (let i = 0; i < 4; i++) await button.press('ArrowRight')
  await expect.poll(() => el.evaluate((e) => e.order), { timeout: 12000 }).toEqual(['3', '4', '5', '1'])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(() => first.evaluate((e) => e.style.transform)).toBe(rest)
  await button.press('Enter')
  await expect(status).toHaveText('Card 2 of 5. Jellyfish')
  await expect.poll(() => el.locator('img').nth(1).evaluate((e) => e.style.transform)).toBe(rest)
})

test('Counter shows the same digits it announces', async ({ page }) => {
  const el = await open(page, 'counter')
  await page.getByRole('radio', { name: 'Percent', exact: true }).click()
  await expect(el.locator('#read')).toHaveText('87.5%')
  await expect(el.locator('[part=text]')).toHaveAttribute('aria-hidden', 'true')
  await expect
    .poll(() =>
      el.evaluate((e) =>
        Array.from(e.shadowRoot.querySelectorAll('b'), (b) => {
          const offset = b.parentElement.getBoundingClientRect().top - b.getBoundingClientRect().top
          return b.textContent.split('\n')[Math.round(offset / parseFloat(getComputedStyle(b).lineHeight))]
        }).join(''),
      ),
    )
    .toBe('875')
})

test('Cipher reserves the final width and decodes', async ({ page }) => {
  const el = await open(page, 'cipher')
  const during = await el.evaluate((e) => {
    e.play()
    const letters = [...e.shadowRoot.querySelectorAll('em')]
    return { busy: letters.some((l) => l.style.color), width: e.getBoundingClientRect().width }
  })
  expect(during.busy).toBe(true)
  await expect
    .poll(() => el.locator('em').evaluateAll((nodes) => nodes.map((n) => n.textContent).join('')))
    .toBe('Secretsignal')
  expect((await el.boundingBox()).width).toBeCloseTo(during.width, 1)
})

test('Assemble finishes with one accessible phrase', async ({ page }) => {
  const el = await open(page, 'assemble')
  await expect(el.locator('b').last()).toHaveCSS('opacity', '1')
  await expect(el.locator('#read')).toHaveText('Everything in its place')
  await expect(el.locator('[part=text]')).toHaveAttribute('aria-hidden', 'true')
  expect((await el.ariaSnapshot()).match(/Everything in its place/g)).toHaveLength(1)
})

for (const name of ['dots', 'aurora'])
  test(name + ' lets buttons work and suspends drawing', async ({ page }) => {
    const el = await open(page, name)
    const supported = await el.evaluate((e) => {
      const button = document.createElement('button')
      button.textContent = 'Try me'
      button.onclick = () => (button.textContent = 'Clicked')
      e.append(button)
      const c = e.shadowRoot.querySelector('canvas')
      const method = e.localName === 'rdev-dots' ? 'clearRect' : 'drawArrays'
      const ctx = c.getContext(method === 'clearRect' ? '2d' : 'webgl')
      e.draws = 0
      if (!ctx) return false
      const draw = ctx[method].bind(ctx)
      ctx[method] = (...args) => {
        e.draws++
        draw(...args)
      }
      return true
    })
    await el.getByRole('button').click()
    await expect(el.getByRole('button')).toHaveText('Clicked')
    if (supported) await expect.poll(() => el.evaluate((e) => e.draws)).toBeGreaterThan(1)
    await el.evaluate((e) => (e.style.transform = 'translateY(200vh)'))
    await expect(el).not.toBeInViewport()
    expect(
      await el.evaluate(async (e) => {
        const frame = () => new Promise(requestAnimationFrame)
        await frame()
        const before = e.draws
        await frame()
        await frame()
        return e.draws - before
      }),
    ).toBe(0)
  })

for (const [name, variant, key, value] of [
  ['dots', 'Quiet', 'spacing', '30'],
  ['aurora', 'Dawn', 'strength', '1.3'],
  ['assemble', 'Scatter', 'duration', '1100'],
  ['cipher', 'Blocks', 'duration', '1900'],
  ['counter', 'Percent', 'value', '87.5'],
  ['stack', 'Fan', 'rotation', '14'],
])
  test(name + ' variants update controls and examples', async ({ page }) => {
    const el = await open(page, name)
    const buttons = page.locator('.presets button')
    const control = page.locator('.settings [name="' + key + '"]')
    const initial = await control.inputValue()
    await buttons.filter({ hasText: variant }).click()
    await expect(control).toHaveValue(value)
    await expect(el).toHaveAttribute(key, value)
    const code = page.locator('#settings-example code')
    await expect(code).toContainText(key + '="' + value + '"')
    await page.locator('.properties').getByRole('tab', { name: 'React' }).click()
    await expect(code).toContainText(key + '={' + value + '}')
    await control.evaluate((input, value) => {
      input.value = value
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }, initial)
    await expect(page.locator('.presets [aria-checked=true]')).toHaveCount(0)
    await page.locator('[data-action=reset]').click()
    await expect(buttons.first()).toHaveAttribute('aria-checked', 'true')
    await expect(control).toHaveValue(initial)
  })
