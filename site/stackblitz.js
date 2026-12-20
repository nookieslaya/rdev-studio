import {version} from '../package.json'
import {example} from './example.js'

// This tag only needs to contain the photos.
const photoTag = 'v0.31.0'
const photos = [
  ['balloons', 'Hot air balloons'],
  ['jellyfish', 'Jellyfish underwater'],
  ['eruption', 'Volcanic eruption'],
  ['lorikeet', 'Rainbow lorikeet'],
  ['cabin-2x', 'Cabin under the northern lights']
]

function styles({slug, category}) {
  const size = {
    backgrounds:'display: grid; place-items: center; width: 100%; min-height: 100dvh;',
    text:(slug === 'ticker' ? 'width: 100vw; ' : '') + 'font-size: clamp(2rem, 8vw, 6rem); font-weight: 750;',
    navigation:'--dock-icon: white; max-width: 100%;',
    forms:'width: min(85vw, 22rem);',
    cards:slug === 'orbit' ? 'padding: 2rem; border-radius: 1.5rem; background: #192945;' : slug === 'stack' ? 'width: min(60vw, 14rem);' : 'width: min(90vw, 54rem);',
    photos:['arc','card-fan'].includes(slug) && 'width: 100%;'
  }[category] || 'width: min(86vw, 28rem);'
  return `* { box-sizing: border-box; }
body { margin: 0; background: #0c162a; color: #f5f8ff; font: 1.25rem/1.45 system-ui, sans-serif; text-align: center; }
body, #root { display: grid; place-items: center; width: 100%; min-height: 100dvh; }
rdev-${slug} { ${['magnet', 'check-trace', 'receipt', 'select-motion'].includes(slug) ? 'width: auto;' : size} }
h1, h2 { margin: 0; font-size: clamp(2rem, 8vw, 6rem); line-height: 1.1; }
img { display: block; width: 100%; object-fit: cover; }
article { padding: 3rem 1rem; border-radius: 1rem; background: #192945; }
rdev-arc img { width: min(52vw, 18rem); aspect-ratio: 4/5; }
rdev-badge > div { padding: 3rem 2rem; }
rdev-rotor { color: #141629; }
rdev-glow { display: grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap: 1rem; }
input, select, label { font: inherit; color: inherit; accent-color: #ff906c; }
input, select { max-width: 100%; padding: .7rem; border: 1px solid #657899; border-radius: .6rem; background: #192945; }
input:not([type=checkbox], [type=radio]) { width: 100%; }
input[type=checkbox] { width: 2.5rem; height: 2.5rem; }
label { padding: .75rem 1.5rem; }
`
}

function openProject(effect, technology, values) {
  const {slug, title, blurb} = effect
  const react = technology === 'React'
  let index = 0
  const code = example(slug, technology, values).map(([line]) => line).join('\n')
    .replace(/src="\/[^"]+\.webp" alt="[^"]*"/g, () => {
      const [name, alt] = photos[index++]
      return `${react ? 'crossOrigin' : 'crossorigin'}="anonymous" src="https://cdn.jsdelivr.net/gh/nookieslaya/rdev-studio@${photoTag}/public/photos/${name}.webp" alt="${alt}"`
    })
  const head = `<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
`
  const cdn = `https://cdn.jsdelivr.net/npm/@rdev-studio/styles@${version}/lib/${slug}.js`
  const dependencies = {react:'19', 'react-dom':'19', vite:'7', '@rdev-studio/styles':version}
  const files = react ? {
    'package.json':JSON.stringify({private:true, type:'module', scripts:{dev:'vite'}, dependencies}, null, 2),
    'index.html':head + '<div id="root"></div>\n<script type="module" src="/src/main.jsx"></script>',
    'src/main.jsx':`import React from 'react'
import {createRoot} from 'react-dom/client'
import Example from './Example.jsx'
import './style.css'

createRoot(document.getElementById('root')).render(<Example />)`,
    'src/Example.jsx':"import React from 'react'\n" + code,
    'src/style.css':styles(effect)
  } : {
    // This kind of project opens fastest, but ignores styles and scripts linked in index.html.
    'index.html':code.replace(/^<script.*<\/script>\n+/, ''),
    'index.js':`import './style.css'

// On your own page, one line of HTML does the same:
// <script type="module" src="${cdn}"></script>
const script = document.createElement('script')
script.type = 'module'
script.src = '${cdn}'
document.head.append(script)
`,
    'style.css':styles(effect)
  }

  const form = Object.assign(document.createElement('form'), {
    hidden:true, method:'post', action:'https://stackblitz.com/run', target:'_blank', rel:'noopener'
  })
  function add(name, value) {
    form.append(Object.assign(document.createElement('input'), {type:'hidden', name:'project' + name, value}))
  }
  add('[title]', title)
  add('[description]', blurb)
  add('[template]', react ? 'node' : 'javascript')
  if (react) add('[dependencies]', JSON.stringify(dependencies))
  for (const [path, content] of Object.entries(files)) add(`[files][${path}]`, content)
  document.body.append(form)
  try { form.submit() } finally { form.remove() }
}

export function openButton(effect, technology, values) {
  const button = Object.assign(document.createElement('button'), {
    className:'stackblitz', type:'button', title:'Open in StackBlitz (opens in a new tab)'
  })
  button.setAttribute('aria-label', button.title)
  button.innerHTML = '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 4H3v13h13v-5M9 11l8-8m-6 0h6v6"/></svg><span>Open in StackBlitz</span>'
  button.onclick = () => openProject(effect, technology(), values())
  return button
}
