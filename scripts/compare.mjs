// Draws every effect with the library from an older commit and with the current files, and compares the pictures.
// An effect that uses no new setting must look the same. Usage: npm run compare -- [commit] [browser ...]
import {execFileSync} from 'node:child_process'
import {createServer} from 'node:http'
import {mkdtemp, mkdir, readFile, rm, symlink, writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {extname, join, normalize} from 'node:path'
import {pathToFileURL} from 'node:url'
import * as playwright from '@playwright/test'
import {firefoxOptions} from './firefox-home.mjs'

const [base = 'origin/main', ...chosen] = process.argv.slice(2)
const browsers = chosen.length ? chosen : ['chromium', 'webkit', 'firefox']
const root = process.cwd()
const work = await mkdtemp(join(tmpdir(), 'rdev-compare-'))
const types = {'.js':'text/javascript', '.webp':'image/webp', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.css':'text/css'}
let server

try {
  const old = join(work, 'old')
  await mkdir(old)
  execFileSync('tar', ['-x', '-C', old], {input: execFileSync('git', ['archive', base], {maxBuffer: 2 ** 30})})
  await symlink(join(root, 'node_modules'), join(old, 'node_modules'))
  const vite = join(root, 'node_modules/vite/bin/vite.js')
  for (const [name, cwd] of [['before', old], ['after', root]]) {
    execFileSync(process.execPath, [vite, 'build', '--config', 'vite.library.js', '--outDir', join(work, name), '--emptyOutDir', '--logLevel', 'error'], {cwd, stdio: 'inherit'})
  }
  // Both sides get the same content: the tiles of the older gallery.
  const {effects} = await import(pathToFileURL(join(old, 'site/catalog.js')))

  server = createServer(async (request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, 'http://localhost').pathname))
    const [, version, slug] = path.match(/^\/(before|after)\/page\/([\w-]+)$/) ?? []
    if (slug) {
      response.setHeader('content-type', 'text/html; charset=utf-8')
      response.end(`<!doctype html><html lang="en"><style>body{margin:24px;font:16px system-ui;background:#26324a;color:#fff}main{max-width:420px}img{max-width:100%;height:auto}</style><main>${effects.find(effect => effect.slug === slug).tile}</main><script type="module" src="/${version}/index.js"></script>`)
      return
    }
    try {
      const file = await readFile(/^\/(before|after)\//.test(path) ? join(work, path) : join(old, 'public', path))
      response.setHeader('content-type', types[extname(path)] ?? 'application/octet-stream')
      response.end(file)
    } catch { response.writeHead(404).end() }
  })
  await new Promise(done => server.listen(0, '127.0.0.1', done))
  const address = `http://127.0.0.1:${server.address().port}`

  const different = []
  await Promise.all(browsers.map(async name => {
    const executablePath = name === 'webkit' ? process.env.WEBKIT_PATH : undefined
    const browser = await playwright[name].launch(executablePath ? {executablePath} : name === 'firefox' ? firefoxOptions() : {})
    try {
      // Reduced motion gives every effect one still state.
      const page = await browser.newPage({viewport: {width: 520, height: 620}, reducedMotion: 'reduce'})
      const picture = async (version, slug, quiet) => {
        await page.goto(`${address}/${version}/page/${slug}`)
        await page.evaluate(async () => {
          const names = new Set([...document.querySelectorAll('*')].map(element => element.localName).filter(name => name.startsWith('rdev-')))
          await Promise.all([...names].map(name => customElements.whenDefined(name)))
          await Promise.all([...document.images].map(image => { image.loading = 'eager'; return image.decode().catch(() => {}) }))
          await document.fonts.ready
        })
        // Some layers are painted a moment later, so wait until enough pictures in a row agree.
        let last = await page.screenshot()
        for (let tries = 0, same = 0; tries < 60; tries++) {
          const next = await page.screenshot()
          same = next.equals(last) ? same + 1 : 0
          if (same === quiet) return next
          last = next
        }
        throw new Error(`${name}: ${version} ${slug} never comes to rest`)
      }
      for (const {slug} of effects) {
        let before = await picture('before', slug, 1), after = await picture('after', slug, 1)
        // A picture taken too early differs by chance. A real change is still there after a longer wait.
        if (!before.equals(after)) { before = await picture('before', slug, 15); after = await picture('after', slug, 15) }
        if (before.equals(after)) continue
        different.push(`${name} ${slug}`)
        await mkdir(join(root, 'test-results/compare'), {recursive: true})
        await writeFile(join(root, `test-results/compare/${name}-${slug}-before.png`), before)
        await writeFile(join(root, `test-results/compare/${name}-${slug}-after.png`), after)
      }
    } finally { await browser.close() }
  }))
  const total = effects.length * browsers.length
  console.log(`${total - different.length} of ${total} pictures are the same as in ${base}`)
  if (different.length) {
    console.log(`Different: ${different.join(', ')}\nSee test-results/compare`)
    process.exitCode = 1
  }
} finally {
  server?.close()
  await rm(work, {recursive: true, force: true})
}
