import { readFileSync } from 'node:fs'
import { origin, homeUrl, galleryUrl, effectUrl } from '../site/routes.js'
import { test, expect, effects, go, clipboard } from './helpers.js'

const { name, version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)))
const cdn = `https://cdn.jsdelivr.net/npm/${name}@${version}/lib/slats.js`

test('install cards copy the npm import and plain HTML', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await go(page, '/')
  await clipboard(page)
  await expect(page.locator('#install-command')).toHaveText('npm install ' + name)
  const cards = page.locator('#install .code-card')
  await cards.first().locator('.copy-example').click()
  expect(await page.evaluate(() => window.copied)).toBe(`import '${name}/slats'`)
  const html = cards.last()
  await html.locator('.copy-example').click()
  expect(await page.evaluate(() => window.copied)).toBe(`<script type="module" src="${cdn}"></script>

<rdev-slats>
  <img src="balloons.webp" alt="Hot air balloons">
</rdev-slats>`)
  expect(await html.locator('pre').evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true)
  expect(await html.evaluate(el => el.getBoundingClientRect().right)).toBeLessThanOrEqual(360)
})

for (const { slug, title, blurb } of [
  ...effects,
  { title: 'gallery', slug: 'gallery' },
  { title: 'rdev/studio', slug: '' },
]) {
  const path = blurb ? '/effects/' + slug + '/' : slug ? '/gallery/' : '/'
  test(path, async ({ page }) => {
    await go(page, path)
    await expect(page).toHaveTitle(
      blurb
        ? title + ' · rdev/studio'
        : slug
          ? 'Effect gallery · rdev/studio'
          : 'rdev/studio · Interactive HTML effects',
    )
    const description = await page.locator('meta[name=description]').getAttribute('content')
    expect(description.trim()).toBeTruthy()
    if (blurb) expect(description.toLowerCase()).toContain(blurb.toLowerCase())
    const canonical = new URL(await page.locator('link[rel=canonical]').getAttribute('href'))
    expect(canonical.href).toBe('https://effects.rdev.website' + path)
    const picture = new URL(await page.locator('meta[property="og:image"]').getAttribute('content')).pathname
    expect((await page.request.get(picture)).headers()['content-type']).toBe('image/jpeg')
    if (!blurb) return
    await expect(page.locator('#detail')).toBeVisible()
    await expect(page.locator('#detail h1').first()).toHaveText(title)
    expect(await page.locator('#settings-example code').evaluate((e) => e.textContent.length)).toBeGreaterThan(40)
    await expect(page.locator('.frameworks button')).toHaveText(['HTML', 'React', 'Vue', 'Svelte', 'Source'])
    expect(await page.locator('#settings-example code').textContent()).not.toMatch(/<style|class(Name)?=/)
    expect(await page.locator('#guide > li').count()).toBeGreaterThan(0)
    await expect(page.locator('.properties tbody tr').first()).toBeAttached()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440)
  })
}
for (const [from, to] of [
  ['/?effect=flow', '/effects/flow/'],
  ['/?view=gallery&category=text', '/gallery/?category=text'],
  ['/?q=glass', '/gallery/?q=glass'],
  ['/effects/flow', '/effects/flow/'],
]) {
  test(from, async ({ page }) => {
    await page.goto(from)
    await expect(page).toHaveURL(to)
    await expect(page.locator(to.startsWith('/gallery') ? '#gallery' : '#detail')).toBeVisible()
  })
}
test('unknown legacy effect stays on home', async ({ page }) => {
  await go(page, '/?effect=unknown')
  await expect(page.locator('#home')).toBeVisible()
})

test.describe('missing page', () => {
  test.use({ expected404: '/effects/no-such-effect/' })
  test('unknown slug returns 404 with links back', async ({ page, expected404 }) => {
    const response = await page.goto(expected404)
    expect(response.status()).toBe(404)
    await expect(page).toHaveTitle('Page not found · rdev/studio')
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex')
    await expect(page.locator('link[rel=canonical], meta[property^="og:"]')).toHaveCount(0)
    const main = page.locator('#missing')
    await expect(main.locator('h1')).toHaveText('Page not found')
    await main.getByRole('link', { name: 'Browse effects' }).click()
    await expect(page.locator('#gallery')).toBeVisible()
    await page.goBack()
    await main.getByRole('link', { name: 'Home' }).click()
    await expect(page.locator('#home')).toBeVisible()
  })
})

test('sitemap lists every page exactly once', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text()
  const urls = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), (match) => match[1])
  const paths = [homeUrl(), galleryUrl(), ...effects.map(({ slug }) => effectUrl(slug))]
  expect(urls.sort()).toEqual(paths.map((path) => origin + path).sort())
  expect(xml).not.toContain('<lastmod>')
})

test('robots points to the sitemap', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots.split('\n')).toContain('Sitemap: ' + origin + '/sitemap.xml')
})

test('llms.txt names the package and every effect', async ({ request }) => {
  const guide = await (await request.get('/llms.txt')).text()
  expect(guide).toContain('npm install ' + name)
  expect(guide).toContain(cdn)
  for (const { title, slug } of effects) {
    expect(guide).toContain('[' + title + '](' + origin + effectUrl(slug) + ')')
  }
})
