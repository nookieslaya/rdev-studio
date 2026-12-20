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
    expect(code).toContain('https://cdn.jsdelivr.net/gh/nookieslaya/rdev-studio@v0.31.0/public/photos/balloons.webp')
    expect(file(react ? 'src/style.css' : 'style.css')).toContain('28rem')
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
    if (name === 'swell') expect(wrapper).toContain('play(): void')
    if (name === 'rotor') expect(wrapper).toContain('next(): void')
    if (name === 'bubble') expect(wrapper).toContain("addEventListener('change'")
    if (name === 'badge') expect(wrapper).toContain('strap-text')
    if (name === 'dock') expect(wrapper).toContain('--dock-item-radius')
    expect(element).toContain(version)
    expect(wrapper.startsWith("'use client'")).toBe(true)
    expect(wrapper).toContain("import('./element.js')")
    expect(element + wrapper.replace("import('./element.js')", '')).not.toMatch(/\?inline|@rdev-studio\/styles|(?:from|import)\s*\(?['"]\./)
  }
})
