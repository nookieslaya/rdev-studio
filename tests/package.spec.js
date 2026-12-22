import { test, expect, effects, go, openCode } from './helpers.js'
import { examples } from '../site/examples.js'
import { example } from '../site/example.js'
import { panels, settingsFor } from '../site/demos/panels.js'

// What a build tool does: find the package's files.
const imports = '<script type="importmap">{"imports":{"@rdev-studio/styles/":"/lib/"}}</script>'

test('every Customize setting of a short example changes its code', () => {
  for (const id of Object.keys(examples)) {
    const values = panels[id].presets[0].values
    const code = (changes, format) => example(id, format, new Map(Object.entries({ ...values, ...changes })
      .filter(([, v]) => v != null && v !== false && v !== '').map(([k, v]) => [k, v === true ? '' : String(v)])))
      .map(([line]) => line).join('\n')
    for (const s of settingsFor(id)) {
      const now = values[s.name]
      const next = s.type === 'range' ? (now === s.max ? s.min : s.max) : s.type === 'toggle' ? !now
        : s.type === 'choice' ? Object.keys(s.options).find((key) => key !== now) : s.type === 'color' ? '#123456' : 'A <b> {x} & "y"'
      for (const format of ['HTML', 'React', 'Vue', 'Svelte']) {
        const changed = code({ [s.name]: next }, format)
        expect(changed, id + ' ' + s.name + ' ' + format).not.toBe(code({}, format))
        if (s.type === 'text') expect(changed).toContain('A &lt;b&gt; &#123;x&#125; &amp;')
      }
    }
  }
})

for (const { slug } of effects.filter((e) => !['hero', 'preset'].includes(e.slug))) {
  test('plain HTML ' + slug, async ({ page }) => {
    await go(page, '/effects/' + slug + '/')
    await openCode(page, 'HTML')
    await expect(page.locator('#scope [value=all]')).toHaveAttribute('aria-pressed', 'true')
    const snippet = await page.locator('#settings-example code').textContent()
    expect(snippet).toContain("import '@rdev-studio/styles/" + slug + "'")
    expect(snippet).not.toMatch(/["']\.?\/(?:lib|photos)\/|cdn[^"]*\/lib\//)
    await page.route('**/*.webp', (route) => route.fulfill({ path: 'public/photos/eruption.webp', headers: { 'access-control-allow-origin': '*' } }))
    await page.route(/\/lib\/[\w-]+(\.js)?$/, (route) =>
      route.fulfill({
        path: route.request().url().replace(/.*(?=lib\/)/, '').replace(/(\.js)?$/, '.js'),
        headers: { 'access-control-allow-origin': '*' },
        contentType: 'text/javascript',
      }),
    )
    await page.route('**/example.html', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><meta charset=utf-8><link rel=icon href=data:,><body>' + imports + snippet,
      }),
    )
    await page.goto('/example.html')
    if (slug === 'receipt') {
      await page.locator('#preset').fill('Evening')
      await page.locator('button[type=submit]').click()
      await expect(page.locator('rdev-receipt')).toHaveText('Preset “Evening” saved.')
    }
    await expect(page.locator('rdev-' + slug + ':defined').first()).toBeVisible()
  })
}

const look = {
  // Three facts per effect that a bare, unstyled example would fail.
  toss: { box: 'rdev-toss', height: 400, styled: 'rdev-toss > button' },
  toast: { box: '.save', height: 36, styled: '.save' },
  pile: { box: 'rdev-pile article', height: 300, styled: 'rdev-pile article' },
  contour: { box: 'rdev-contour', height: 400, styled: 'rdev-contour' },
}
for (const slug of Object.keys(examples)) {
  test('copied ' + slug + ' looks like its preview', async ({ page }) => {
    const code = example(slug, 'HTML', new Map()).map(([line]) => line).join('\n')
    await page.route(/\/lib\/[\w-]+(\.js)?$/, (route) => route.fulfill({
      path: route.request().url().replace(/.*(?=lib\/)/, '').replace(/(\.js)?$/, '.js'),
      contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' },
    }))
    await page.route('**/example.html', (route) => route.fulfill({
      contentType: 'text/html', body: '<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width"><link rel=icon href=data:,><body>' + imports + code,
    }))
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    for (const width of [1200, 360]) {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/example.html')
      const { box, height, styled } = look[slug]
      await expect(page.locator('rdev-' + slug + ':defined')).toHaveCount(1)
      expect((await page.locator(box).first().boundingBox()).height).toBeGreaterThanOrEqual(height)
      await expect(page.locator(styled).first()).not.toHaveCSS('background-color', /rgba\(0, 0, 0, 0\)|rgb\(239, 239, 239\)/)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
    if (slug === 'toss') await expect(page.locator('rdev-toss')).toHaveAttribute('data-live', '')
    if (slug === 'toast') {
      await page.locator('.save').click()
      await expect(page.locator('rdev-toast')).toContainText('Settings saved')
      await page.getByRole('button', { name: 'Undo' }).click()
      await expect(page.locator('rdev-toast')).toContainText('Save undone')
    }
    if (slug === 'pile') {
      await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
      const top = (n) => page.locator('rdev-pile article').nth(n).evaluate((el) => Math.round(el.getBoundingClientRect().top))
      await expect.poll(() => top(0)).toBeLessThan(130)
      expect(await top(2)).toBeLessThan(200)
    }
    expect(errors).toEqual([])
  })
}
