import {existsSync, readFileSync} from 'node:fs'
import {test, expect, go, openCode} from './helpers.js'
import {example} from '../site/example.js'
import {examples} from '../site/examples.js'
import {sectionCode} from '../site/section-code.js'
import {sections, sectionParts, templates} from '../site/sections.js'
import {effects} from '../site/catalog.js'

const read = path => existsSync('examples/' + path) ? readFileSync('examples/' + path, 'utf8') : undefined
const element = (key, technology = 'HTML') => example(key, technology, new Map()).map(([line]) => line).join('\n')
const pricing = (layout, technology = 'HTML', values) => sectionCode(sectionParts('pricing', layout, read), technology, values)

// Copied code on an empty page of someone else, with or without CSS of their own.
async function paste(page, code, css = '') {
  await page.route(/\/lib\/.+\.js$/, route => route.fulfill({path:new URL(route.request().url()).pathname.slice(1), contentType:'text/javascript'}))
  const html = code.replace(/@rdev-studio\/styles\/([\w/-]+)/g, '/lib/$1.js')
  await page.route(/\/own\.html/, route => route.fulfill({contentType:'text/html', body:`<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width"><link rel=icon href=data:,><title>Own</title><style>body{margin:0;font-family:system-ui}${css}</style>${html}`}))
  await page.goto('/own.html')
}
const css = (locator, name) => locator.evaluate((node, name) => getComputedStyle(node)[name], name)

test('copied code has no styles of the preview', () => {
  for (const technology of ['HTML', 'React', 'Vue', 'Svelte']) {
    for (const key of Object.keys(examples)) {
      const code = element(key, technology)
      expect(code, key + technology).not.toMatch(/<style|class(Name)?=/)
      expect(code.split('\n').length, key + technology).toBeLessThan(60)
    }
    for (const layout of Object.keys(sections.pricing.layouts)) {
      const code = pricing(layout, technology)
      expect(code, layout + technology).not.toMatch(/<style|class(Name)?=|connect\(/)
      expect(code, layout + technology).toMatch(technology === 'React' ? /Pricing.*from '@rdev-studio\/styles\/react'/ : /^\s*import '@rdev-studio\/styles\/sections\/pricing'$/m)
    }
  }
  expect(pricing('plans', 'HTML', new Map([['--rdev-pop', '#c4b1ff']]))).toContain('--rdev-pop: #c4b1ff;')
})

// Whatever is in the gallery has short code. A new kind of page fails here until it has some.
test('nothing in the gallery is left with styles, classes or missing imports in its code', () => {
  for (const {slug} of effects) for (const technology of ['HTML', 'React', 'Vue', 'Svelte']) {
    const codes = slug in sections ? Object.keys(sections[slug].layouts).map(layout => sectionCode(sectionParts(slug, layout, read), technology))
      : [slug in templates ? sectionCode(templates[slug](read), technology) : element(slug, technology)]
    for (const code of codes) {
      expect(code, slug + technology).not.toMatch(/<style|class(Name)?=|undefined|npm install/)
      const wide = technology !== 'React' && code.includes('@rdev-studio/styles/sections/')
      const used = [...new Set(Array.from(code.matchAll(technology === 'React' ? /<([A-Z]\w+)/g : /<rdev-([\w-]+)/g), ([, name]) => name))]
      // The import of a section, a site or Create Preset brings the elements inside.
      if (technology === 'React') for (const name of used) expect(code.match(/import \{([^}]*)\} from '@rdev-studio\/styles\/react'/)[1], slug).toMatch(new RegExp('\\b' + name + '\\b'))
      else if (!wide && slug !== 'preset') for (const name of used) expect(code, slug + technology).toContain(`'@rdev-studio/styles/${name}'`)
    }
  }
})

test('Create Preset is finished on an empty page and saves with a function of the page', async ({page}) => {
  await paste(page, element('preset'), 'body{padding:20px}')
  const form = page.locator('rdev-preset > form')
  await expect.poll(() => css(form, 'display')).toBe('grid')
  expect(await css(form, 'backgroundColor')).toBe('rgb(18, 28, 45)')
  await form.locator('[type=range]').fill('80')
  await expect(form.locator('[data-value]')).toHaveText('80%')
  await page.evaluate(() => { document.querySelector('rdev-preset').save = async preset => { window.saved = preset } })
  await form.locator('[name=title]').fill('Dusk')
  await form.locator('button').click()
  await expect(form.locator('rdev-receipt')).toHaveText('Preset “Dusk” saved.')
  expect(await page.evaluate(() => window.saved)).toEqual({name:'Dusk', intensity:80, thumbnail:null})
  // Taken out and put back, it still saves, once. Without a function it uses the storage of the browser.
  await page.evaluate(() => { const node = document.querySelector('rdev-preset'), {parentNode} = node; node.remove(); parentNode.append(node); node.save = undefined })
  await form.locator('button').click()
  await expect(form.locator('rdev-receipt')).toHaveText('Preset “Dusk” saved.')
  await page.evaluate(() => { document.querySelector('rdev-preset').save = () => Promise.reject(new Error('Offline')) })
  await form.locator('button').click()
  await expect(form.locator('[role=alert]')).toHaveText('Saving failed. Try again.')
})

test('Menu and Fold look finished on their own', async ({page}) => {
  await paste(page, element('menu') + element('fold').replace(/<script[\s\S]*?<\/script>/, "<script type=module>import '/lib/fold.js'</script>"))
  const button = page.locator('rdev-menu > button')
  await expect.poll(() => css(button, 'backgroundColor')).toBe('rgb(0, 105, 84)')
  expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44)
  await expect.poll(() => css(page.locator('summary').first(), 'borderTopWidth')).toBe('1px')
  expect((await page.locator('summary').first().boundingBox()).height).toBeGreaterThanOrEqual(44)
})

test('a CSS reset does not take the finished look away', async ({page}) => {
  await paste(page, element('menu') + element('fold').replace(/<script[\s\S]*?<\/script>/, "<script type=module>import '/lib/fold.js'</script>"),
    '*{margin:0;padding:0} button{background:none;border:0;border-radius:0;font:inherit;color:inherit}')
  await expect.poll(() => css(page.locator('rdev-menu > button'), 'backgroundColor')).toBe('rgb(0, 105, 84)')
  await expect.poll(() => css(page.locator('summary').first(), 'paddingTop')).toBe('18px')
  expect(await css(page.locator('rdev-fold p').first(), 'marginBottom')).toBe('18px')
  // Bundlers may add the reset after the library.
  await page.addStyleTag({content:'button{background:none} summary{padding:0} h2{font-size:inherit}'})
  expect(await css(page.locator('rdev-menu > button'), 'backgroundColor')).toBe('rgb(0, 105, 84)')
  expect(await css(page.locator('summary').first(), 'paddingTop')).toBe('18px')
})

test('styles of the page win over the finished look', async ({page}) => {
  await paste(page, element('menu') + element('fold').replace(/<script[\s\S]*?<\/script>/, "<script type=module>import '/lib/fold.js'</script>")
    + '<rdev-menu id="mine"><button class="btn">Own</button><div hidden><button>One</button></div></rdev-menu>', 'rdev-menu button{background:rgb(1,2,3)} rdev-fold summary{padding:3px 0} .btn{all:revert}')
  await expect(page.locator('rdev-fold')).toHaveJSProperty('isConnected', true)
  await expect.poll(() => page.locator('head style').count()).toBeGreaterThanOrEqual(3)
  expect(await css(page.locator('rdev-menu > button').first(), 'backgroundColor')).toBe('rgb(1, 2, 3)')
  expect(await css(page.locator('summary').first(), 'paddingTop')).toBe('3px')
  // A button with a class is somebody's own.
  expect(await css(page.locator('.btn'), 'borderRadius')).not.toBe('10px')
})

test('a pasted Pricing section works and takes the colors and rules of the page', async ({page}) => {
  await page.setViewportSize({width:1200, height:800})
  await paste(page, pricing('plans'), ':root{--rdev-pop:rgb(1,200,3)} rdev-pricing h2{color:rgb(9,8,7)}')
  const plans = page.locator('rdev-pricing article'), best = plans.nth(1)
  await expect.poll(async () => { const a = await plans.first().boundingBox(), b = await best.boundingBox(); return b.x > a.x + 100 }).toBe(true)
  expect(await css(best, 'backgroundColor')).toBe('rgb(1, 200, 3)')
  expect(await css(page.locator('h2'), 'color')).toBe('rgb(9, 8, 7)')
  await page.getByRole('button', {name:'Own room'}).click()
  await expect(best.locator('rdev-counter')).toHaveAttribute('value', '980')
  // Taken out and put back, it still answers.
  await page.locator('rdev-pricing').evaluate(node => { const {parentNode} = node; node.remove(); parentNode.append(node) })
  await expect(best.locator('rdev-counter')).toHaveAttribute('value', '840')
  await page.getByRole('button', {name:'Own room'}).click()
  await expect(best.locator('rdev-counter')).toHaveAttribute('value', '980')
})

test('the page of an effect shows the short code and adds only what was changed', async ({page}) => {
  await go(page, '/effects/menu/')
  const code = page.locator('#settings-example code')
  await openCode(page, 'HTML')
  await expect(code).toContainText('<rdev-menu>')
  await expect(code).not.toContainText('--menu')
  await page.locator('[name=align]').selectOption('start')
  await expect(code).toContainText('align="start"')
  await expect(code).not.toContainText('--menu')
})

test('Swell keeps every letter in its place while it moves', async ({page}) => {
  await paste(page, '<h1 style="font-size:80px"><rdev-swell>City after dark</rdev-swell></h1><script type="module">import "/lib/swell.js"</script>')
  const text = page.locator('rdev-swell')
  await expect.poll(() => text.evaluate(node => node.shadowRoot.querySelectorAll('b').length)).toBeGreaterThan(5)
  const box = await text.boundingBox()
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  // Each letter is scaled back to the width it started with, in every frame.
  const worst = await text.evaluate(async node => {
    const glyphs = [...node.shadowRoot.querySelectorAll('b')]
    let worst = 0
    for (let frame = 0; frame < 40; frame++) {
      await new Promise(requestAnimationFrame)
      for (const glyph of glyphs) worst = Math.max(worst, Math.abs(glyph.getBoundingClientRect().width - glyph.parentElement.getBoundingClientRect().width))
    }
    return {worst, heavier:glyphs.some(glyph => parseFloat(getComputedStyle(glyph).fontWeight) > 450)}
  })
  expect(worst.heavier).toBe(true)
  expect(worst.worst).toBeLessThan(.2)
})

test('a class on the element turns its whole finished look off', async ({page}) => {
  const names = ['autoplay', 'canopy', 'fold', 'glow', 'menu', 'pile', 'segment', 'seam', 'ticker', 'transition', 'bento', 'split']
  const inside = name => example(name, 'HTML', new Map()).map(([line]) => line).join('\n').replace(/<script[\s\S]*?<\/script>/g, '')
  const load = `<script type="module">${names.map(name => `import "/lib/${name}.js"`).join('\n')}</script>`
  await paste(page, names.map(inside).join('\n').replace(/<rdev-([\w-]+)/g, '<rdev-$1 class="mine"') + load)
  for (const name of names) await expect(page.locator(`rdev-${name}:defined`).first()).toBeAttached()
  // Without the style that holds the look nothing may change.
  const changed = await page.evaluate(names => {
    const tags = names.flatMap(name => [...document.querySelectorAll(`rdev-${name}, rdev-${name} *`)])
    const read = () => tags.map(tag => { const s = getComputedStyle(tag); return [s.padding, s.backgroundColor, s.fontWeight, s.fontSize, s.borderRadius, s.objectFit].join() })
    const before = read()
    const looks = [...document.head.querySelectorAll('style')].filter(style => style.textContent.includes(':not([class]'))
    if (looks.length < names.length - 1) throw new Error('Only ' + looks.length + ' looks found')
    for (const style of looks) style.remove()
    return read().flatMap((now, i) => now === before[i] ? [] : [tags[i].closest(names.map(name => 'rdev-' + name).join()).localName + ' ' + tags[i].localName + ': ' + before[i] + ' / ' + now])
  }, names)
  expect(changed).toEqual([])
})

const layouts = Object.entries(sections).flatMap(([kind, {layouts}]) => Object.keys(layouts).map(layout => [kind, layout]))
for (const [kind, layout] of layouts) test(`pasted ${kind}/${layout} is finished on an empty page`, async ({page}) => {
  const errors = [], parts = sectionParts(kind, layout, read)
  page.on('pageerror', error => errors.push(error.message))
  // The photos come from this repository, not from the network.
  await page.route(/cdn\.jsdelivr\.net\/.+\/public\//, route => route.fulfill({path:'public/' + route.request().url().split('/public/')[1]}))
  // A wide font, because the system font of a visitor may be one.
  await paste(page, sectionCode(parts, 'HTML'), 'body{font-family:Verdana,"DejaVu Sans",sans-serif}')
  const host = page.locator('body > rdev-' + parts.name)
  for (const width of [1200, 360, 320]) {
    await page.setViewportSize({width, height:800})
    await expect.poll(async () => (await host.boundingBox()).height).toBeGreaterThan(100)
    await expect(host.locator('h1, h2, img').filter({visible:true}).first()).toBeVisible()
    // The colors of the section or the site arrive with the import.
    await expect.poll(() => css(host, 'backgroundColor')).not.toBe('rgba(0, 0, 0, 0)')
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  }
  expect(await page.evaluate(() => [...document.querySelectorAll('*')].filter(el => el.localName.startsWith('rdev-') && !customElements.get(el.localName)).map(el => el.localName))).toEqual([])
  expect(errors).toEqual([])
})

test('a color above a section and ordinary rules change it', async ({page}) => {
  const heroes = sectionCode(sectionParts('heroes', 'peak', read), 'HTML')
  await paste(page, heroes, ':root{--rdev-pop:rgb(1,200,3);--rdev-font-title:monospace} rdev-heroes h1{font-weight:300} rdev-heroes p{color:rgb(9,8,7)}')
  await expect.poll(() => css(page.locator('rdev-heroes'), 'backgroundColor')).toBe('rgb(1, 200, 3)')
  expect(await css(page.locator('h1'), 'fontFamily')).toBe('monospace')
  expect(await css(page.locator('h1'), 'fontWeight')).toBe('300')
  expect(await css(page.locator('rdev-heroes p'), 'color')).toBe('rgb(9, 8, 7)')
})

test('a product page takes other goods, also when they were set early', async ({page}) => {
  const parts = sectionParts('shop', 'product', read)
  const goods = "{lamp:{name:'Lamp', cost:30, photo:'/photos/mug.webp', alt:'A lamp', line:'Bright.', kinds:[['Small'], ['Large', 45]], facts:{Weight:'1 kg'}}}"
  await paste(page, parts.html + `<script>document.querySelector('rdev-shop').goods = ${goods}</script><script type="module">import '@rdev-studio/styles/sections/shop'</script>`)
  await expect(page.locator('main h1')).toHaveText('Lamp')
  await page.getByText('Large').click()
  await expect(page.locator('main h1 ~ rdev-counter')).toHaveAttribute('value', '45')
  await page.evaluate(() => { document.querySelector('rdev-shop').goods = {cup:{name:'Cup', cost:5, photo:'/photos/mug.webp', alt:'', line:'Warm.', kinds:[['One']], facts:{}}} })
  await expect(page.locator('main h1')).toHaveText('Cup')
})

test('the built library keeps the styles of whole sites', async ({page}) => {
  for (const [kind, layout, part] of [['company', 'lights', 'main form'], ['shop', 'shop', 'main > ul'], ['app', 'tonight', 'main']]) {
    await paste(page, sectionCode(sectionParts(kind, layout, read), 'HTML'))
    await expect.poll(() => css(page.locator(part), 'display'), kind).toBe('grid')
    // Firefox calls a photo corrupt when the page is left while it loads.
    await page.waitForLoadState('networkidle')
  }
})

test('rules with two tags win over the look of cards too', async ({page}) => {
  const load = ['glow', 'holo', 'pile'].map(name => `import "/lib/${name}.js"`).join('\n')
  await paste(page, ['glow', 'holo', 'pile'].map(name => element(name).replace(/<script[\s\S]*?<\/script>/, '')).join('\n') + `<script type="module">${load}</script>`,
    'rdev-glow p{color:rgb(1,2,3)} rdev-holo small{font-size:9px} rdev-pile h2{font-size:21px}')
  await expect.poll(() => css(page.locator('rdev-glow > article').first(), 'paddingTop')).toBe('22px')
  expect(await css(page.locator('rdev-glow p').first(), 'color')).toBe('rgb(1, 2, 3)')
  expect(await css(page.locator('rdev-holo small').first(), 'fontSize')).toBe('9px')
  expect(await css(page.locator('rdev-pile h2').first(), 'fontSize')).toBe('21px')
})

test('a chosen text color is written once, also on a dark field', () => {
  for (const key of ['range', 'color']) {
    const code = example(key, 'React', new Map([[`--${key}-ink`, '#ff0000'], [`--${key}-field`, '#101a2e']])).map(([line]) => line).join('\n')
    expect(code.match(new RegExp(`--${key}-ink`, 'g')), key).toHaveLength(1)
    expect(code).toContain('#ff0000')
  }
})
