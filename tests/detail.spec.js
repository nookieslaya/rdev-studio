import { check, test, expect, go, clipboard, openCode } from './helpers.js'
test('live settings and remembered technology', async ({ page: p }) => {
  const go = async (s) => {
    await p.goto('/effects/' + s + '/')
    await p.waitForSelector('#detail:not([hidden])')
  }
  const code = () => p.locator('#settings-example code').textContent()
  const tab = (n) => openCode(p, n)
  await go('fragment')
  await tab('HTML')
  check('live values shown', /gap="24"/.test(await code()))
  await p.locator('.settings [name=gap]').first().fill('40')
  await p.waitForFunction(() => document.querySelector('#settings-example').textContent.includes('gap="40"'))
  await p.locator('.settings [name=no-glow]').check()
  await p.waitForFunction(() => document.querySelector('#settings-example').textContent.includes('no-glow'))
  await tab('React')
  check('flag in React', /glow=\{false\}/.test(await code()) && /gap=\{40\}/.test(await code()))
  await p.locator('#scope [value=changes]').click()
  check('keeps edits', /gap=\{40\}/.test(await code()))
  check('click removes setting', !/rotation/.test(await code()))
  await go('signature')
  check('technology remembered', /from '@rdev-studio\/styles\/react'/.test(await code()))
})

test('code grows and copies', async ({ page }) => {
  await go(page, '/effects/fragment/')
  const height = () => page.locator('#source').evaluate(el => el.offsetHeight)
  const before = await height()
  await page.getByRole('button', { name: 'Show more' }).click()
  await expect.poll(height).toBeGreaterThan(before + 100)
  await page.getByRole('button', { name: 'Show less' }).click()
  await expect.poll(height).toBe(before)
  await clipboard(page)
  for (const name of ['HTML', 'Source']) {
    await openCode(page, name)
    await page.locator('.settings-head .copy-example').click()
    expect(await page.evaluate(() => window.copied)).toBe((await page.locator('#settings-example code').textContent()).trimEnd())
  }
  await expect(page.locator('#settings-example')).toContainText('export')
  await expect(page.locator('#install')).toHaveCount(0)
})
test('flow color updates preview and examples', async ({ page }) => {
  await go(page, '/effects/flow/')
  await page.locator('input[name="--flow-to"]').evaluate((input) => {
    input.value = '#00ff88'
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await expect(page.locator('.stage rdev-flow')).toHaveCSS('--flow-to', /00ff88/)
  await openCode(page)
  await expect(page.locator('#settings-example code')).toContainText('#00ff88')
})
