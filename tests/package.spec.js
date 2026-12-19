import { test, expect, effects, go } from './helpers.js'
for (const { slug } of effects.filter((e) => !['hero', 'preset'].includes(e.slug))) {
  test('plain HTML ' + slug, async ({ page }) => {
    await go(page, '/effects/' + slug + '/')
    await page.locator('#settings-HTML').click()
    await page
      .locator('.settings-table button[aria-pressed=false]')
      .evaluateAll((buttons) => buttons.forEach((b) => b.click()))
    const snippet = await page.locator('#settings-example code').textContent()
    expect(snippet).toContain('./lib/' + slug + '.js')
    await page.route('**/*.webp', (route) => route.fulfill({ path: 'public/photos/eruption.webp' }))
    await page.route(/\/lib\/[\w-]+\.js$/, (route) =>
      route.fulfill({
        path: new URL(route.request().url()).pathname.slice(1),
        contentType: 'text/javascript',
      }),
    )
    await page.route('**/example.html', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><meta charset=utf-8><link rel=icon href=data:,><body>' + snippet,
      }),
    )
    await page.goto('/example.html')
    await expect(page.locator('rdev-' + slug + ':defined').first()).toBeVisible()
  })
}
