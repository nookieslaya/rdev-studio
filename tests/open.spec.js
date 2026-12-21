import {transformWithOxc} from 'vite'
import {properties} from '../site/props.js'
import {componentName} from '../site/example.js'
import {readFileSync} from 'node:fs'
import {test, expect, go, effects} from './helpers.js'

const {version} = JSON.parse(readFileSync('package.json'))

test('open current HTML and React settings at phone width', async ({page}) => {
  await page.setViewportSize({width:360, height:800})
  const posts = []
  await page.context().route('https://stackblitz.com/**', async route => {
    posts.push(route.request())
    await route.fulfill({contentType:'text/html', body:'Intercepted'})
  })
  await go(page, '/effects/fragment/')
  const buttons = page.getByRole('button', {name:/Open in StackBlitz.*new tab/})
  await expect(buttons).toHaveCount(2)
  await page.locator('#ranges input').first().fill('40')
  await page.locator('#settings-React').click()
  expect(posts).toHaveLength(0)
  for (const [index, template] of ['javascript', 'node'].entries()) {
    const button = buttons.nth(index)
    expect(await button.evaluate(el => el.getBoundingClientRect().right)).toBeLessThanOrEqual(360)
    await button.click()
    await expect.poll(() => posts.length).toBe(index + 1)
    const request = posts[index]
    expect(request.method()).toBe('POST')
    expect(request.url()).toBe('https://stackblitz.com/run')
    const data = new URLSearchParams(request.postData())
    expect(data.get('project[template]')).toBe(template)
    expect(data.get('project[title]')).toBeTruthy()
    expect(data.get('project[description]')).toBeTruthy()
    const file = path => data.get('project[files][' + path + ']')
    const react = template === 'node'
    const paths = react ? ['package.json', 'index.html', 'src/main.jsx', 'src/Example.jsx', 'src/style.css'] : ['index.html', 'index.js', 'style.css']
    expect([...data.keys()].filter(key => key.startsWith('project[files]')).sort()).toEqual(paths.map(path => 'project[files][' + path + ']').sort())
    const code = file(react ? 'src/Example.jsx' : 'index.html')
    expect(code).toContain(react ? 'gap={40}' : 'gap="40"')
    expect(code).toContain(react ? 'crossOrigin="anonymous"' : 'crossorigin="anonymous"')
    expect(code).toContain('https://cdn.jsdelivr.net/gh/nookieslaya/rdev-studio@v0.35.0/public/photos/cabin.webp')
    expect(code).toContain('public/photos/cabin-2x.webp')
    expect(file(react ? 'src/style.css' : 'style.css')).toContain('258px')
    if (react) {
      expect(file('index.html')).toContain('src/main.jsx')
      expect(file('src/main.jsx')).toContain('Example')
      const pkg = JSON.parse(file('package.json'))
      expect(pkg.dependencies['@rdev-studio/styles']).toBe(version)
      expect(JSON.parse(data.get('project[dependencies]'))).toEqual(pkg.dependencies)
    } else {
      expect(code).not.toContain('<script')
      expect(file('index.js')).toContain(`https://cdn.jsdelivr.net/npm/@rdev-studio/styles@${version}/lib/fragment.js`)
    }
  }
  for (const tech of ['Vue', 'Svelte']) {
    await page.locator('#settings-' + tech).click()
    await expect(buttons).toHaveCount(1)
  }
  await page.locator('#show-guide').click()
  await expect(page.locator('#guide')).toContainText('npx shadcn@latest add https://effects.rdev.website/r/fragment.json')
})

test('templates omit StackBlitz and shadcn', async ({page}) => {
  for (const slug of ['hero', 'preset']) {
    await go(page, '/effects/' + slug + '/')
    await page.locator('#show-guide').click()
    await expect(page.locator('.stackblitz')).toHaveCount(0)
    await expect(page.locator('#guide')).not.toContainText('shadcn')
  }
})

test('registry lists standalone components for every effect', async ({request}) => {
  const {items} = await (await request.get('/r/registry.json')).json()
  const names = effects.map(effect => effect.slug).filter(name => !['hero', 'preset'].includes(name))
  const theme = items.pop()
  expect(theme).toMatchObject({name:'riftroom', type:'registry:file'})
  const result = await (await request.get('/r/riftroom.json')).json()
  expect(result.files[0].content).toContain('@layer riftroom')
  expect(items.map(item => item.name)).toEqual(names)
  for (const entry of items) {
    const {name} = entry
    const item = await (await request.get('/r/' + name + '.json')).json()
    expect(item).toMatchObject({...entry, type:'registry:component', dependencies:[]})
    expect(entry.files).toEqual(['element.js', 'index.tsx'].map(file => {
      const path = `components/rdev/${name}/${file}`
      return {path, target:'@' + path, type:'registry:component'}
    }))
    const [element, wrapper] = item.files.map(file => file.content)
    expect(() => new Function(element)).not.toThrow()
    if (name === 'swell' || name === 'reveal') expect(wrapper).toContain('play(): void')
    if (name === 'rotor') expect(wrapper).toContain('next(): void')
    if (name === 'squish') expect(wrapper).toContain('press(x: number')
    if (['bubble','split','sidebar','bento'].includes(name)) expect(wrapper).toContain("addEventListener('change'")
    if (name === 'badge') expect(wrapper).toContain('strap-text')
    if (name === 'dock') expect(wrapper).toContain('--dock-item-radius')
    expect(element).toContain(version)
    expect(wrapper.startsWith("'use client'")).toBe(true)
    expect(wrapper).toContain("import('./element.js')")
    expect(element + wrapper.replace("import('./element.js')", '')).not.toMatch(/\?inline|@rdev-studio\/styles|(?:from|import)\s*\(?['"]\./)
  }
})

const assets = 'https://cdn.jsdelivr.net/gh/nookieslaya/rdev-studio@v0.35.0/public/'
const library = `https://cdn.jsdelivr.net/npm/@rdev-studio/styles@${version}/lib/`

async function draw(page, file, size) {
  const preview = await page.context().newPage()
  await preview.setViewportSize(size)
  const errors = []
  preview.on('pageerror', error => errors.push(error.message))
  preview.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await preview.emulateMedia({reducedMotion:'reduce'})
  const headers = {'access-control-allow-origin':'*'}
  await preview.route('https://cdn.jsdelivr.net/**', route => {
    const url = route.request().url()
    const path = url.startsWith(library) ? 'lib/' + url.slice(library.length) : 'public/' + url.slice(assets.length)
    return route.fulfill({path, headers})
  })
  await preview.route('https://example.test/**', route => {
    const path = new URL(route.request().url()).pathname
    // StackBlitz serves the page as UTF-8 too.
    if (path === '/') return route.fulfill({contentType:'text/html; charset=utf-8', body:
      '<!doctype html><meta charset="utf-8"><style>' + file('style.css') + '</style>' + file('index.html') +
      '<script type="module" src="/index.js"></script>'})
    if (path === '/favicon.ico') return route.fulfill({status:204})
    const source = file(path.slice(1))
    if (source == null) throw new Error('The project has no file for ' + path)
    const body = source.replace("import './style.css'", '')
    return route.fulfill({contentType:'text/javascript', body})
  })
  await preview.goto('https://example.test/')
  await preview.evaluate(async () => {
    const elements = [...document.querySelectorAll('.stage *')].filter(el => el.localName.startsWith('rdev-'))
    await Promise.all(elements.map(el => customElements.whenDefined(el.localName)))
    await Promise.all([...document.images].map(img => img.decode()))
    await document.fonts.ready
  })
  expect(errors).toEqual([])
  return {preview, errors}
}

function appearance(stage, slug) {
  const frame = stage.getBoundingClientRect()
  const nodes = [...stage.querySelectorAll('*')].filter(el =>
    !el.closest('[slot=copies],dialog') && el.getClientRects().length && (el.localName === 'rdev-' + slug ||
      [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim())))
  return nodes.map(el => {
    const {fontFamily, fontSize, fontWeight, lineHeight, color, backgroundColor} = getComputedStyle(el)
    const box = el.getBoundingClientRect()
    return {
      tag:el.localName, fontFamily, fontSize, fontWeight, lineHeight, color, backgroundColor,
      x:box.left - frame.left, y:box.top - frame.top
    }
  })
}

for (const {slug} of effects.filter(effect => !['hero','preset'].includes(effect.slug))) {
  test('export the live ' + slug + ' stage in both formats', async ({page}) => {
    await page.emulateMedia({reducedMotion:'reduce'})
    const posts = []
    await page.context().route('https://stackblitz.com/**', route => {
      posts.push(new URLSearchParams(route.request().postData()))
      return route.fulfill({contentType:'text/html', body:'Intercepted'})
    })
    await go(page, '/effects/' + slug + '/')
    const stage = page.locator('.stage')
    // Focus colors and labels sit in the folded Accessibility group.
    await page.locator('.settings details').evaluateAll(list => list.forEach(d => { d.open = true }))
    const slider = page.locator('.settings input[type=range]').first()
    if (await slider.count()) await slider.press('ArrowRight')
    else await page.locator('.settings input[type=color]').first().fill('#346789')
    if (slug === 'receipt') {
      await stage.locator('input').fill('Evening {blue}')
      await stage.locator('button').evaluate(el => el.click())
      await expect(stage.locator('rdev-receipt')).toContainText('Evening {blue}')
    }
    if (slug === 'halftone') await page.locator('.settings select').selectOption({label:'Text'})
    if (slug === 'glow') await page.locator('.settings [name=each]').uncheck()
    if (slug === 'bubble' || slug === 'dock') await stage.locator('button').nth(1).evaluate(el => el.click())
    if (slug === 'select-motion') await stage.locator('select').selectOption('png')
    await page.locator('#settings-React').click()
    await stage.scrollIntoViewIfNeeded()
    await stage.evaluate(async el => {
      await Promise.all([...el.querySelectorAll('img')].map(img => img.decode()))
      await document.fonts.ready
    })
    const {photos, texts, tags} = await stage.evaluate(el => {
      const nodes = [...el.querySelectorAll('*')].filter(n => !n.closest('[slot=copies],[data-chapter-stage]'))
      return {
        photos:nodes.filter(n => n.matches('img')).map(n => new URL(n.src).pathname.slice(1)),
        texts:nodes.filter(n => !n.matches('time,output')).flatMap(n =>
          [...n.childNodes].filter(c => c.nodeType === 3).flatMap(c => c.data.split('\n').map(s => s.trim()).filter(Boolean))),
        tags:nodes.filter(n => n.localName.startsWith('rdev-')).map(n => n.localName.slice(5))
      }
    })
    // The project opens at the top of the scene.
    await stage.evaluate(el => el.querySelector('.norda-scroll')?.scrollTo(0, 0))
    const expected = await stage.evaluate(appearance, slug)
    const size = await stage.evaluate(el => ({width:el.clientWidth, height:el.clientHeight}))
    const settings = await stage.locator('rdev-' + slug).first().evaluate((el, rows) =>
      rows.flatMap(([key, prop]) => {
        if (key.startsWith('::') || key.startsWith('slot') || key === 'preview') return []
        const value = key.startsWith('--') ? el.style.getPropertyValue(key) ||
          el.closest('form')?.style.getPropertyValue(key) : el.getAttribute(key)
        return value ? [[key, prop, value.trim()]] : []
      }), properties[slug])
    expect(settings.length).toBeGreaterThan(0)
    for (const [i, template] of ['javascript','node'].entries()) {
      await page.locator('.stackblitz').nth(i).click()
      await expect.poll(() => posts.length).toBe(i + 1)
      const data = posts[i]
      expect(data.get('project[template]')).toBe(template)
      const file = path => data.get('project[files][' + path + ']')
      const code = file(i ? 'src/Example.jsx' : 'index.html')
      const css = file(i ? 'src/style.css' : 'style.css')
      expect(code + css).not.toMatch(/data:|#detail|preset-stage|tile-stage|--reach:|--_extra/)
      expect(code).not.toMatch(/class(?:Name)?="frame"|slot="(?:copies|card-)|\binert\b|\bdata-(?!(?:autoplay|squish-avoid|pointer|fixed|roam-exit|tug-area|close|danger|open-drawer)(?=[\s=>]))|(?:translate|rotate|z-index|zIndex|transform|will-change|willChange):/)
      expect(css).toContain('100dvh')
      for (const photo of photos) expect(code).toContain(assets + photo)
      expect(code.match(/crossorigin="anonymous"/gi) ?? []).toHaveLength(photos.length)
      for (const text of texts) expect(code).toContain(text.replaceAll('&','&amp;'))
      for (const tag of tags) expect(code).toContain('<' + (i ? componentName(tag) : 'rdev-' + tag))
      for (const [name, prop, value] of settings) {
        const mapped = i && prop && !(slug === 'magnet' && name === '--magnet-strength')
        if (mapped && /^-?[\d.]+(px|ms|%)?$/.test(value) && prop !== 'area') {
          const number = parseFloat(value)
          expect(code).toContain(prop + '={' + (prop === 'offset' ? Math.abs(number) : number) + '}')
        } else if (name.startsWith('--') && !mapped) {
          expect(code).toContain(name)
          expect(code).toContain(value)
        } else expect(code).toContain((mapped ? prop : name) + '="' + value + '"')
      }
      if (['submit','sidebar','badge','bubble','dock','fluid','rotor','warp','orbit','contour','receipt','autoplay'].includes(slug)) {
        const behavior = file(i ? 'src/behavior.js' : 'behavior.js')
        expect(behavior).toContain('export function connect(root)')
        expect(behavior).toBe(posts[0].get('project[files][behavior.js]'))
        if (i) expect(code).toContain('useEffect(() => connect(stage.current), [])')
      }
      if (slug === 'select-motion') expect(code).toContain(i ? 'defaultValue="png"' : 'value="png" selected')
      if (slug === 'rotor' && i) expect(code).toContain('engage\\ntell stories\\nsell\\nstay with you')
      if (i) {
        for (const path of ['src/main.jsx','src/Example.jsx']) await transformWithOxc(file(path), path)
        continue
      }
      const {preview, errors} = await draw(page, file, size)
      await expect(preview.locator('rdev-' + slug).first()).toBeVisible()
      await expect.poll(async () => {
        const actual = await preview.locator('.stage').evaluate(appearance, slug)
        // The window has the size of the stage, so only rounding may differ.
        return actual.map((item, index) => {
          const ref = expected[index]
          const close = key => Math.abs(parseFloat(ref?.[key]) - parseFloat(item[key])) < 2 ? ref[key] : item[key]
          return {...item, x:close('x'), y:close('y'), fontSize:close('fontSize'), lineHeight:close('lineHeight')}
        })
      }).toEqual(expected)
      expect(errors).toEqual([])
      await preview.close()
    }
  })
}
