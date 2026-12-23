// Check the React code the site offers for copying, in a blank Vite + React project.
// Run before a release: npm run test:react. It installs React and Vite in a temp folder only.
import {execFileSync, spawn} from 'node:child_process'
import {existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {chromium, webkit, firefox} from '@playwright/test'
import {example, componentName, isSlot, sample} from '../site/example.js'
import {properties} from '../site/props.js'
import {firefoxOptions} from './firefox-home.mjs'
import {sections, sectionParts} from '../site/sections.js'
import {sectionCode} from '../site/section-code.js'

const root = new URL('..', import.meta.url).pathname
const dir = mkdtempSync(join(tmpdir(), 'rdev-react-'))
const run = (cmd, args, cwd = dir) => execFileSync(cmd, args, {cwd, stdio: ['ignore', 'pipe', 'inherit']}).toString()
const failures = []

// 1. The package as it would be published.
run('npm', ['run', 'build'], root)
const tarball = join(dir, run('npm', ['pack', '--silent', '--pack-destination', dir], root).trim().split('\n').pop())

// 2. One component per effect, as the effect page shows it: plain, and with every setting the page offers.
mkdirSync(join(dir, 'src/examples'), {recursive: true})
const keys = Object.keys(properties).filter(key => {
  const source = readFileSync(join(root, 'react/index.js'), 'utf8')
  return new RegExp(`export const ${componentName(key)}\\b`).test(source)
})
const names = []
for (const key of keys) {
  // Like site/settings.js: CSS parts and slots are documented, not settable; values come from sample().
  const settable = properties[key].filter(row => !row[0].startsWith('::part(') && !isSlot(row))
  for (const [suffix, values] of [['', new Map()], ['All', new Map(settable.map(row => [row[0], sample(row)]))]]) {
    const name = componentName(key).replace(/\W/g, '') + suffix + 'Example'
    const code = example(key, 'React', values).map(([text]) => text).join('\n')
      .replace('export default function Example()', `export default function ${name}()`)
      // The page shows JavaScript. TypeScript needs to know what the ref holds.
      .replace('useRef(null)', 'useRef<any>(null)')
      .replace(/^( *(?:async )?function \w+)\((event|\{ currentTarget \})\)/gm, '$1($2: any)')
    writeFileSync(join(dir, 'src/examples', name + '.tsx'), code)
    names.push([name, key])
  }
}
// The ready sections and pages, one component for each layout.
const sectionFile = path => {
  const file = join(root, 'examples', path)
  return existsSync(file) ? readFileSync(file, 'utf8') : undefined
}
let layouts = 0
for (const [kind, {layouts: list}] of Object.entries(sections)) for (const layout of Object.keys(list)) {
  const parts = sectionParts(kind, layout, sectionFile)
  const name = `Section${++layouts}Example`
  writeFileSync(join(dir, 'src/examples', name + '.tsx'), (parts.site ? '// @ts-nocheck: the scripts of whole pages are plain JavaScript.\n' : '') + sectionCode(parts, 'React')
    .replace(/export default function (Section|Page)\(\)/, `export default function ${name}()`)
    .replace('useRef(null)', 'useRef<any>(null)')
    .replace('function connect(section)', 'function connect(section: any)')
    .replace(/= (event|value) =>/g, '= ($1: any) =>'))
  // Checked by the first element of the section.
  names.push([name, parts.html.match(/<rdev-([\w-]+)/)[1]])
}
// The Riftroom "Get code" React tab, taken from its source.
const files = readFileSync(join(root, 'site/riftroom-files.js'), 'utf8')
const start = files.indexOf('React: `${theme}') + 'React: `${theme}'.length
writeFileSync(join(dir, 'src/examples/Riftroom.tsx'),
  "import '@rdev-studio/styles/themes/riftroom.css'" + files.slice(start, files.indexOf('}`', start) + 1).replace(/\\`/g, '`'))

writeFileSync(join(dir, 'src/main.tsx'), `import {StrictMode, type JSX} from 'react'
import {createRoot} from 'react-dom/client'
${names.map(([name]) => `import ${name} from './examples/${name}'`).join('\n')}
import Riftroom from './examples/Riftroom'
const list: [string, string, () => JSX.Element][] = [${names.map(([name, key]) => `['${name}', '${key}', ${name}]`).join(', ')}]
createRoot(document.getElementById('root')!).render(<StrictMode>
  <div id="riftroom"><Riftroom /></div>
  {list.map(([name, key, Example]) => <section key={name} data-name={name} data-key={key}><Example /></section>)}
</StrictMode>)
`)
writeFileSync(join(dir, 'index.html'), '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>React check</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>')
writeFileSync(join(dir, 'vite.config.js'), "import {defineConfig} from 'vite'\nimport react from '@vitejs/plugin-react'\nexport default defineConfig({plugins: [react()], build: {chunkSizeWarningLimit: 5000}})")
writeFileSync(join(dir, 'tsconfig.json'), JSON.stringify({compilerOptions: {
  target: 'ES2022', module: 'ESNext', moduleResolution: 'bundler', jsx: 'react-jsx', strict: true, noEmit: true, skipLibCheck: false, types: ['vite/client']
}, include: ['src']}))
writeFileSync(join(dir, 'package.json'), '{"name":"react-check","private":true,"type":"module"}')
run('npm', ['install', '--silent', 'react', 'react-dom', '@types/react', '@types/react-dom', 'typescript', 'vite', '@vitejs/plugin-react', tarball])

// 3. Types and build.
try { run('npx', ['tsc', '-p', '.']) } catch (error) { failures.push('TypeScript:\n' + error.stdout) }
try { run('npx', ['vite', 'build', '--logLevel', 'error']) } catch (error) {
  console.error('React check failed: the examples do not build. Project kept in ' + dir)
  process.exit(1)
}

// 4. Every example in three browsers, mounted twice by StrictMode.
const server = spawn('npx', ['vite', 'preview', '--port', '4193', '--strictPort'], {cwd: dir, stdio: 'ignore'})
await new Promise(resolve => setTimeout(resolve, 2500))
try {
  for (const type of [chromium, webkit, firefox]) {
    const browser = await type.launch(type === firefox ? firefoxOptions() : {})
    const page = await browser.newPage({viewport: {width: 1000, height: 800}})
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => {
      const text = message.text()
      if (['error', 'warning'].includes(message.type()) && !/Failed to load resource|\.webp|\.jpg|WebGL|GPU stall/i.test(text)) errors.push(text)
    })
    await page.goto('http://localhost:4193/')
    await page.waitForFunction(() => [...document.querySelectorAll('section[data-key]')].every(section =>
      [...section.querySelectorAll('*')].filter(el => el.localName.startsWith('rdev-')).every(el => customElements.get(el.localName))), null, {timeout: 20000})
      .catch(() => {})
    if (!await page.locator('#riftroom').count()) throw new Error(`${type.name()}: the page did not render\n  ` + errors.join('\n  '))
    // Receipt stays empty until its form is saved.
    for (const form of await page.locator('section[data-key=receipt] form').all()) {
      await form.locator('input').fill('Evening')
      await form.locator('button').click()
      await form.locator('rdev-receipt').filter({hasText: 'Evening'}).waitFor({timeout: 5000}).catch(() => {})
    }
    const broken = await page.evaluate(() => [...document.querySelectorAll('section[data-key]')].filter(section => {
      const host = section.querySelector('rdev-' + section.dataset.key)
      // Backgrounds such as Dots only hold a comment that shows where content goes.
      const background = ['dots', 'aurora'].includes(section.dataset.key)
      return !host || !customElements.get(host.localName) || !(host.childNodes.length || background)
    }).map(section => section.dataset.name))
    if (broken.length) failures.push(`${type.name()}: elements not defined or empty: ${broken.join(', ')}`)

    // Events through the adapter.
    const changed = await page.evaluate(async () => {
      const segment = document.querySelector('#riftroom rdev-segment')
      const seen = new Promise(resolve => segment.addEventListener('change', event => resolve(event.detail?.value), {once: true}))
      segment.querySelector('[aria-pressed=false]').click()
      return Promise.race([seen, new Promise(resolve => setTimeout(() => resolve(null), 2000))])
    })
    if (!changed) failures.push(`${type.name()}: Segment change event did not fire`)

    // The Riftroom example keeps the page layout.
    const layout = await page.evaluate(() => {
      const card = document.querySelector('#riftroom .rdev-card').getBoundingClientRect()
      const segment = document.querySelector('#riftroom rdev-segment').getBoundingClientRect()
      const toggle = document.querySelector('#riftroom rdev-switch').getBoundingClientRect()
      const [save, cancel] = [...document.querySelectorAll('#riftroom .rdev-button[data-kind]')].map(el => el.getBoundingClientRect())
      return {segment: segment.width < card.width / 2, toggle: card.right - toggle.right < 40, gap: cancel.left - save.right >= 6}
    })
    for (const [check, ok] of Object.entries(layout)) if (!ok) failures.push(`${type.name()}: Riftroom layout, ${check}`)
    if (errors.length) failures.push(`${type.name()}: console\n  ` + [...new Set(errors)].join('\n  '))
    console.log(`${type.name()}: ${names.length + 1} examples checked`)
    await browser.close()
  }
} finally {
  server.kill()
}

if (failures.length) {
  console.error('\nReact check failed:\n' + failures.join('\n'))
  console.error('Project kept in ' + dir)
  process.exit(1)
}
rmSync(dir, {recursive: true, force: true})
console.log(`React check passed: ${keys.length} effects (plain and with every setting), ${layouts} sections and the Riftroom example, in Chromium, WebKit and Firefox.`)
