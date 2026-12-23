import { test, expect, effects, go, openCode } from './helpers.js'
import { isExample } from '../site/catalog.js'
import { examples } from '../site/examples.js'
import { example } from '../site/example.js'
import { panels, settingsFor } from '../site/demos/panels.js'

// What a build tool does: find the package's files.
const imports = '<script type="importmap">{"imports":{"@rdev-studio/styles/":"/lib/"}}</script>'

// These settings only matter after another one is changed.
const needs = { 'halftone headline': { material: 'text' } }

test('every Customize setting of a short example changes its code', () => {
  for (const id of Object.keys(examples)) {
    const preset = panels[id].presets[0].values
    const code = (changes, format) => example(id, format, new Map(Object.entries({ ...preset, ...changes })
      .filter(([, v]) => v != null && v !== false && v !== '').map(([k, v]) => [k, v === true ? '' : String(v)])))
      .map(([line]) => line).join('\n')
    for (const s of settingsFor(id)) {
      const base = needs[id + ' ' + s.name] ?? {}
      const now = preset[s.name]
      const next = s.type === 'range' ? (now === s.max ? s.min : s.max) : s.type === 'toggle' ? !now
        : s.type === 'choice' ? Object.keys(s.options).find((key) => key !== now) : s.type === 'color' ? '#123456' : 'A <b> {x} & "y"'
      for (const format of ['HTML', 'React', 'Vue', 'Svelte']) {
        const changed = code({ ...base, [s.name]: next }, format)
        expect(changed, id + ' ' + s.name + ' ' + format).not.toBe(code(base, format))
        // The message of Receipt is a string in the script, not HTML.
        if (s.type === 'text' && s.content && s.name !== 'confirmation') expect(changed).toContain('&lt;b&gt; &#123;x&#125; &amp;')
      }
    }
  }
})

for (const { slug } of effects.filter((e) => !isExample(e))) {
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

// Photos load from an older release, so each one has to be there already.
test('every photo of an example has a working address', async ({ request }) => {
  const found = new Set(Object.keys(examples).flatMap((id) => example(id, 'HTML', new Map())
    .flatMap(([line]) => line.match(/https:\/\/cdn[^"') ]+/g) ?? [])))
  expect(found.size).toBeGreaterThan(10)
  const answers = await Promise.all([...found].map(async (url) => [url, (await request.head(url)).status()]))
  expect(answers.filter(([, status]) => status !== 200)).toEqual([])
})

test('example styles stay inside the example', () => {
  for (const id of Object.keys(examples)) {
    const css = example(id, 'HTML', new Map()).map(([line]) => line).join('\n').match(/<style>([^]*?)<\/style>/)[1]
    const outer = css.match(/^ {2}[^\s}@/][^{]*(?=\{)/gm) ?? []
    for (const selector of outer) expect(selector.trim(), id).toMatch(/^(\.|rdev-)/)
  }
})

const look = {
  // Three facts per effect that a bare, unstyled example would fail.
  toss: { box: 'rdev-toss', height: 400, styled: 'rdev-toss > button' },
  toast: { box: '.save', height: 36, styled: '.save' },
  pile: { box: 'rdev-pile article', height: 300, styled: 'rdev-pile article' },
  contour: { box: 'rdev-contour', height: 400, styled: 'rdev-contour' },
  roam: { box: 'rdev-roam', height: 500, styled: 'rdev-roam', photos: 17 },
  glimpse: { box: 'rdev-glimpse', height: 400, styled: 'rdev-glimpse', photos: 8 },
  peek: { box: 'rdev-peek', height: 450, styled: 'rdev-peek > div', photos: 2 },
  trail: { box: 'rdev-trail', height: 500, styled: 'rdev-trail', photos: 5 },
  pointer: { box: 'rdev-pointer', height: 500, styled: 'rdev-pointer', photos: 6 },
  arc: { box: 'rdev-arc', height: 250, styled: 'rdev-arc', photos: 6 },
  bento: { box: 'rdev-bento', height: 400, styled: 'rdev-bento article', photos: 5 },
  chapters: { box: 'rdev-chapters', height: 1500, styled: 'rdev-chapters', photos: 3 },
  reveal: { box: 'rdev-reveal', height: 500, styled: 'rdev-reveal', photos: 4 },
  sideways: { box: 'rdev-sideways', height: 400, styled: 'rdev-sideways', photos: 5 },
  ticker: { box: 'rdev-ticker', height: 60, styled: 'rdev-ticker', photos: 5 },
  split: { box: 'rdev-split', height: 500, styled: 'rdev-split figcaption', photos: 1 },
  badge: { box: 'rdev-badge', height: 400, styled: 'rdev-badge > .pass', photos: 1 },
  canopy: { box: '.view', height: 700, styled: '.plan' },
  expand: { box: 'rdev-expand', height: 700, styled: 'rdev-expand', photos: 1 },
  curtain: { box: 'rdev-curtain main', height: 800, styled: 'rdev-curtain main' },
  wake: { box: 'rdev-wake', height: 400, photos: 1 },
  drift: { box: 'rdev-drift', height: 250, photos: 1 },
  'holo': { box: 'rdev-holo', height: 300, styled: '.frame', photos: 1 },
  'bevel': { box: 'rdev-bevel', height: 180, styled: '.frame', photos: 1 },
  'press': { box: 'rdev-press', height: 180, styled: '.frame', photos: 1 },
  'halftone': { box: 'rdev-halftone', height: 180, styled: '.frame', photos: 1 },
  'raster': { box: 'rdev-raster', height: 180, styled: '.frame', photos: 1 },
  'diorama': { box: 'rdev-diorama', height: 170, styled: '.frame', photos: 1 },
  'slats': { box: 'rdev-slats', height: 180, styled: '.frame', photos: 1 },
  'prism': { box: 'rdev-prism', height: 180, styled: '.frame', photos: 1 },
  'fragment': { box: 'rdev-fragment', height: 130, styled: '.frame', photos: 1 },
  'card-fan': { box: 'rdev-card-fan', height: 180, styled: '.frame', photos: 5 },
  'lenticular': { box: 'rdev-lenticular', height: 180, styled: '.frame', photos: 2 },
  'aperture': { box: 'rdev-aperture', height: 180, styled: '.frame', photos: 2 },
  'peel': { box: 'rdev-peel', height: 180, styled: '.frame', photos: 2 },
  'seam': { box: 'rdev-seam', height: 200, styled: 'rdev-seam', photos: 3 },
  orbit: { box: 'rdev-orbit', height: 200, styled: 'rdev-orbit' },
  stack: { box: 'rdev-stack', height: 200, styled: '.frame', photos: 5 },
  glow: { box: 'rdev-glow', height: 200, styled: '.glow-card' },
  rotor: { box: 'rdev-rotor', height: 40, styled: '.pitch' },
  swell: { box: 'rdev-swell', height: 90, styled: '.essay' },
  assemble: { box: 'rdev-assemble', height: 60, styled: '.headline' },
  cipher: { box: 'rdev-cipher', height: 40, styled: '.headline' },
  counter: { box: 'rdev-counter', height: 40, styled: '.headline' },
  ripple: { box: 'rdev-ripple', height: 60, styled: '.headline' },
  echo: { box: 'rdev-echo', height: 60, styled: '.headline' },
  spotlight: { box: 'rdev-spotlight', height: 100, styled: '.headline' },
  squish: { box: 'rdev-squish', height: 470 },
  fluid: { box: 'rdev-fluid', height: 470 },
  beams: { box: 'rdev-beams', height: 470 },
  warp: { box: 'rdev-warp', height: 470 },
  dots: { box: 'rdev-dots', height: 400, styled: 'rdev-dots' },
  aurora: { box: 'rdev-aurora', height: 400, styled: 'rdev-aurora' },
  flow: { box: 'rdev-flow', height: 400, styled: 'rdev-flow' },
  tug: { box: 'rdev-tug', height: 50, styled: '.contact' },
  roll: { box: '.product', height: 400, styled: '.product', photos: 1 },
  shine: { box: '.product', height: 400, styled: '.product', photos: 1 },
  'press-button': { box: '.product', height: 400, styled: '.product', photos: 1 },
  burst: { box: '.product', height: 400, styled: '.product', photos: 1 },
  submit: { box: '.product', height: 400, styled: '.product', photos: 1 },
  morph: { box: '.product', height: 400, styled: '.product', photos: 1 },
  trace: { box: '.product', height: 400, styled: '.product', photos: 1 },
  hold: { box: '.danger', height: 120, styled: '.danger' },
  segment: { box: '.plan', height: 120, styled: '.plan' },
  transition: { box: 'rdev-transition', height: 180, styled: '.desk', photos: 1 },
  sidebar: { box: 'rdev-sidebar', height: 400, styled: 'rdev-sidebar' },
  bubble: { box: 'rdev-bubble', height: 40, styled: '.space', photos: 1 },
  dock: { box: 'rdev-dock', height: 40, styled: '.screen' },
  tabs: { box: 'rdev-tabs', height: 60, styled: '.desk' },
  menu: { box: 'rdev-menu > button', height: 44, styled: '.desk' },
  drawer: { box: 'rdev-drawer > button', height: 44, styled: '.desk' },
  dialog: { box: 'rdev-dialog > button', height: 44, styled: '.desk', photos: 1 },
  tooltip: { box: 'rdev-tooltip > button', height: 44, styled: '.desk', photos: 1 },
  spill: { box: '.sky', height: 340, styled: '.sky' },
  fold: { box: '.questions', height: 250, styled: '.questions' },
  header: { box: 'rdev-header', height: 72, styled: '.page' },
  footer: { box: 'rdev-footer', height: 250, styled: 'rdev-footer' },
  grid: { box: 'rdev-grid', height: 500, photos: 4 },
  carousel: { box: 'rdev-carousel', height: 300, styled: '.page', photos: 5 },
  table: { box: 'rdev-table', height: 250, styled: 'rdev-table' },
  chart: { box: 'rdev-chart', height: 330, styled: '.trip' },
  breadcrumbs: { box: 'rdev-breadcrumbs', height: 24, styled: '.trip' },
  pagination: { box: 'rdev-pagination', height: 44, styled: '.trip' },
  skeleton: { box: 'rdev-skeleton', height: 250, photos: 3 },
  empty: { box: 'rdev-empty', height: 250, styled: 'rdev-empty' },
  button: { box: 'rdev-button', height: 44, styled: 'rdev-button > button' },
  field: { box: 'rdev-field', height: 78, styled: '.trip' },
  choice: { box: 'rdev-choice', height: 150, styled: '.trip' },
  card: { box: 'rdev-card', height: 330, styled: 'rdev-card', photos: 2 },
  label: { box: 'rdev-label', height: 26, styled: 'rdev-label' },
  alert: { box: 'rdev-alert', height: 80, styled: 'rdev-alert' },
  avatar: { box: 'rdev-avatar', height: 44, styled: '.people', photos: 2 },
  combobox: { box: 'rdev-combobox', height: 50, styled: '.trip' },
  calendar: { box: 'rdev-calendar', height: 340, styled: '.trip' },
  command: { box: 'rdev-command', height: 40, styled: '.trip' },
  passcode: { box: 'rdev-passcode', height: 50, styled: '.trip' },
  stepper: { box: 'rdev-stepper', height: 60, styled: '.trip' },
  tags: { box: 'rdev-tags', height: 50, styled: '.trip' },
  range: { box: 'rdev-range', height: 20, styled: '.desk' },
  color: { box: 'rdev-color', height: 30, styled: '.desk' },
  switch: { box: '.option', height: 50, styled: '.option' },
  progress: { box: 'rdev-progress', height: 4, styled: '.desk', photos: 1 },
  autoplay: { box: '.filters', height: 300, styled: '.filters', photos: 1 },
  'file-drop': { box: '.field', height: 230, styled: '.field' },
  scale: { box: '.field', height: 230, styled: '.field' },
  signature: { box: '.field', height: 230, styled: '.field' },
  magnet: { box: '.field', height: 230, styled: '.field' },
  receipt: { box: '.field', height: 230, styled: '.field' },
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
    // Every photo of the preview is in the code with its full address.
    if (look[slug].photos) expect(new Set(code.match(/(?<=src=")https:[^"]+\/photos\/[^"]+/g)).size).toBe(look[slug].photos)
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    for (const width of [1200, 360]) {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/example.html')
      const { box, height, styled } = look[slug]
      await expect(page.locator('rdev-' + slug + ':defined')).not.toHaveCount(0)
      expect((await page.locator(box).first().boundingBox()).height).toBeGreaterThanOrEqual(height)
      if (styled) await expect(page.locator(styled).first()).not.toHaveCSS('background-color', /rgba\(0, 0, 0, 0\)|rgb\(239, 239, 239\)/)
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
