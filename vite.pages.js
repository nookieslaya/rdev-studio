import {cpSync, readFileSync} from 'node:fs'
import {basename, extname, resolve} from 'node:path'
import {installCommand} from './site/command.js'
import {properties} from './site/props.js'
import {categories, effects, retired} from './site/catalog.js'
import {origin, homeUrl, galleryUrl, effectUrl} from './site/routes.js'

const {name:packageName, version, description} = JSON.parse(readFileSync(new URL('./package.json', import.meta.url)))
const archive = packageName.replace(/^@/, '').replace('/', '-') + '-' + version + '.tgz'
const links = {packageName, version, archive, home:homeUrl(), gallery:galleryUrl(), hero:effectUrl('hero')}
const home = {path:homeUrl(), name:'home', title:'rdev/studio · Interactive HTML effects',
  description:'Build interactive pages with native HTML elements that work with React, Vue and Svelte.'}
const gallery = {path:galleryUrl(), name:'gallery', title:'Effect gallery · rdev/studio',
  description:'Browse live effects and filter native HTML elements for React, Vue and Svelte by category or interaction.'}

const missing = {path:'/404.html', title:'Page not found · rdev/studio'}
const isExample = ({category, slug}) => category === 'templates' || slug === 'preset'

function detail(effect) {
  const {slug, title, blurb} = effect
  const description = isExample(effect)
    ? `${blurb}. A ready example built from native HTML elements.`
    : `${blurb}. A native HTML element that works in plain HTML, React, Vue and Svelte.`
  return {path:effectUrl(slug), name:slug, title:title + ' · rdev/studio',
    description}
}

const nested = [gallery, ...effects.map(detail)]
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

function entry(effect) {
  const {slug, title, blurb} = effect
  const usage = isExample(effect) ? 'Example' : '`<rdev-' + slug + '>` · `' + packageName + '/' + slug + '`'
  const settings = (properties[slug] || []).map(([key,,, value]) =>
    '`' + key + '`' + (value ? ' (' + value + ')' : ''))
  return '- [' + title + '](' + origin + effectUrl(slug) + '): ' + blurb + '. ' + [usage, ...settings].join(' · ')
}

const guide = [
  '# rdev/studio', '', '> ' + description, '',
  'Install `' + packageName + '` with `' + installCommand + '`.', '',
  `Copy a component with shadcn using \`npx shadcn@latest add ${origin}/r/<name>.json\`. See ${origin}/r/registry.json for names.`, '',
  '- HTML: Use `<script type="module" src="https://cdn.jsdelivr.net/npm/' + packageName + '@' + version + '/lib/slats.js"></script>` or download the package, copy the lib folder and add `<script type="module" src="./lib/index.js"></script>`. Wrap an image in `<rdev-slats>`.',
  "- React: `import { Slats } from '" + packageName + "/react'` and wrap an image in `<Slats>`.",
  "- Vue: Set `isCustomElement: tag => tag.startsWith('rdev-')` in the compiler options.",
  "- Vue and Svelte: Add `import '" + packageName + "/slats'` in the script and use `<rdev-slats>`.",
  ...Object.entries(categories).flatMap(([key, label]) => [
    '', '## ' + label, '', ...effects.filter(effect => effect.category === key).map(entry)
  ]), ''
]

const files = new Map([
  ['/llms.txt', guide.join('\n')],
  ['/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n'],
  ['/sitemap.xml', [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...[home, ...nested].map(page => '  <url><loc>' + escape(origin + page.path) + '</loc></url>'),
    '</urlset>', ''
  ].join('\n')]
])

function metadata(page) {
  if (page === missing) return `<title>${page.title}</title>
  <meta name="robots" content="noindex">`
  const url = escape(origin + page.path)
  const title = escape(page.title)
  const description = escape(page.description)
  return `<title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${url}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${url}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="${origin}/og/${escape(page.name)}.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Preview of ${title}">
  <meta name="twitter:card" content="summary_large_image">`
}

function servePages(server, dev) {
  server.middlewares.use(async (req, res, next) => {
    const {pathname, search} = new URL(req.url, origin)
    if (pathname === '/themes/riftroom') {
      res.writeHead(308, {Location:pathname + '/' + search})
      return res.end()
    }
    if (pathname === '/themes/riftroom/') return next()
    const moved = retired[pathname.match(/^\/effects\/([\w-]+)\/?$/)?.[1]]
    if (moved) {
      res.writeHead(308, {Location:effectUrl(moved.now)})
      return res.end()
    }
    if (files.has(pathname)) {
      const type = pathname.endsWith('.xml') ? 'application/xml' : 'text/plain'
      res.setHeader('Content-Type', type + '; charset=utf-8')
      return res.end(files.get(pathname))
    }
    const page = dev && pathname === missing.path ? missing
      : nested.find(({path}) => path === pathname || path === pathname + '/')
    const unknown = !page && pathname !== home.path && !extname(pathname) && req.headers.accept?.includes('text/html')
    if (!page && !unknown) return next()
    if (page && pathname !== page.path) {
      res.writeHead(308, {Location:page.path + search})
      return res.end()
    }
    if (!dev && page) {
      req.url = page.path + 'index.html' + search
      return next()
    }
    try {
      let result
      if (dev) {
        const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8')
        result = await server.transformIndexHtml('/index.html', html, req.url)
        result = result.replace(metadata(home), () => metadata(page || missing))
      } else {
        result = readFileSync(resolve(server.config.root, server.config.build.outDir, '404.html'), 'utf8')
      }
      if (unknown) res.statusCode = 404
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.end(result)
    } catch (error) { next(error) }
  })
}

export function pages() {
  return {
    name:'site-pages',
    enforce:'pre',
    transform(css, id) {
      if (id.endsWith('.css?menu-preview')) return '@scope (.menu-preview) {\n' + css + '\n}'
    },
    configureServer(server) { servePages(server, true) },
    configurePreviewServer(server) { servePages(server, false) },
    transformIndexHtml:{
      order:'pre',
      handler(html) {
        const theme = html.includes('<!-- dark panel -->')
        const header = readFileSync(new URL('./site/header.html', import.meta.url), 'utf8')
        html = html.replace('<!-- site header -->', header.trim())
          .replaceAll('{{install}}', theme ? homeUrl() + '#install' : '#install')
        if (theme) {
          const icons = readFileSync(new URL('./site/riftroom-icons.html', import.meta.url), 'utf8')
          const samples = readFileSync(new URL('./site/riftroom-navigation.html', import.meta.url), 'utf8')
          html = html.replace('<!-- riftroom icons -->', icons)
          const panel = html.match(/<section class="panel[^]*?<\/section>/)[0]
          html = html.replace('<!-- dark panel -->', panel.replaceAll('light', 'dark').replace('Light', 'Dark')).replaceAll('<!-- navigation samples -->', samples)
        }
        return html.replace(/{{(\w+)}}/g, (_, key) => links[key])
          .replace('<!-- page metadata -->', metadata(home))
      }
    },
    generateBundle:{
      order:'post',
      handler(_, bundle) {
        const html = String(bundle['index.html'].source)
        for (const [path, source] of files) this.emitFile({type:'asset', fileName:path.slice(1), source})
        this.emitFile({type:'asset', fileName:'404.html', source:html.replace(metadata(home), metadata(missing))})
        // The host has no redirect rules of ours for these, so a small page leads on.
        for (const [slug, {now}] of Object.entries(retired)) {
          const url = effectUrl(now)
          this.emitFile({type:'asset', fileName:effectUrl(slug).slice(1) + 'index.html',
            source:`<!doctype html>\n<html lang="en">\n<meta charset="utf-8">\n<title>Moved · rdev/studio</title>\n<meta name="robots" content="noindex">\n<link rel="canonical" href="${origin}${url}">\n<meta http-equiv="refresh" content="0; url=${url}">\n<p>This effect has a newer version: <a href="${url}">${origin}${url}</a></p>\n</html>\n`})
        }
        for (const page of nested) {
          this.emitFile({type:'asset', fileName:page.path.slice(1) + 'index.html',
            source:html.replace(metadata(home), () => metadata(page))})
        }
      }
    },
    writeBundle({dir}) {
      cpSync('public', dir, {recursive:true, filter:path =>
        basename(path) === archive || !path.endsWith('.tgz')})
    }
  }
}
