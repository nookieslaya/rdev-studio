import {fieldParts} from './demos/fields.js'
import {content as edits, filters, photos, escapeField} from './demos/content.js'
import {icons, colors} from './catalog.js'
import {properties} from './props.js'
import {contentCode} from './demos/content.js'
import {examples} from './examples.js'
import {panels} from './demos/panels.js'
import {assetUrls} from './cdn.js'
// The words of the Toss preview scene.
export const tossWords = 'Lemon, Ginger, Sea salt, Lime, Pink grapefruit, Mint, Yuzu, Blood orange, Basil, Passion fruit, Sour cherry, Peach, Honey, Coconut, Kiwi, Fig, Melon, Pear'
// Build copy-ready code for one element in every supported technology.
// Each line carries the setting it belongs to, so the page can point at it.
const image = ['<img src="/photo.webp" alt="What it shows">']
export const content = {
  tabs: ["<div aria-label=\"Studio\"><button type=\"button\">Projects</button><button type=\"button\">Clients</button><button type=\"button\">Team</button></div><p>Fire line</p><p>Atlas Journal</p><p>Jane Doe</p>"],
  menu: [`<button type="button">Actions</button><div hidden><button type="button"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 17 17 7M8 7h9v9"/></svg>View details</button><button type="button"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m12 4 2.5 5 5.5 1-4 4 1 5.5-5-2.5-5 2.5 1-5.5-4-4 5.5-1z"/></svg>Favorite</button><hr><button type="button" data-danger><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h16v4H4zM6 9v10h12V9M10 13h4"/></svg>Archive</button></div>`],
  drawer: ["<button type=\"button\" data-open-drawer>Details</button><dialog aria-labelledby=\"drawer-title\"><img src=\"/photos/volcano-morning.webp\" alt=\"Volcano at dawn\"><h2 id=\"drawer-title\">Fire line</h2><p>Atlas Journal · 48 frames</p><button type=\"button\" data-close>Close</button></dialog>"],
  'dialog': ["<button type=\"button\" commandfor=\"info\" command=\"show-modal\">Details</button><dialog id=\"info\" aria-label=\"Export details\" closedby=\"any\"><p>24 photos · 86 MB</p><form method=\"dialog\"><button autofocus data-close>Close</button></form></dialog>"],
  'tooltip': ["<button type=\"button\" aria-describedby=\"hint\">Queue</button><span id=\"hint\" role=\"tooltip\" hidden>Review the saved settings</span>"],
  'toast': ["<div role=\"status\" aria-live=\"polite\" aria-atomic=\"false\" aria-relevant=\"additions\"></div>"],
  color: ['<input type="color" aria-label="Accent" name="accent" value="#52ffc9">'],
  range: ['<input type="range" aria-label="Opacity" name="opacity" min="0" max="100" step="5" value="65">'],
  'switch': ["<input type=\"checkbox\" role=\"switch\" name=\"gps\" aria-label=\"Include GPS\">"],
  'progress': ["<progress value=\"35\" max=\"100\" aria-label=\"Export\"></progress>"],
  'transition': ["<figure><img src=\"/photos/volcano-morning.webp\" alt=\"Volcano at dawn\"></figure><h2>Fire line</h2>"],
  'roll': ["<button type=\"button\">Browse prints</button>"],
  'shine': ["<button type=\"button\">Gift card</button>"],
  'press-button': ["<button type=\"button\">Skip 15 s</button>"],
  'burst': ["<button type=\"button\" aria-pressed=\"false\">Save</button>"],
  'hold': ["<button type=\"button\">Hold to delete</button>"],
  'submit': ["<button type=\"submit\">Subscribe</button>"],
  'segment': ["<button type=\"button\" aria-pressed=\"true\" value=\"month\">Monthly</button><button type=\"button\" value=\"year\" aria-pressed=\"false\">Yearly</button>"],
  'morph': ["<button type=\"button\" aria-label=\"Playback\" aria-pressed=\"false\" aria-expanded=\"false\"><svg aria-hidden=\"true\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"><path d=\"M5 3L21 12L5 21Z\" fill=\"currentColor\"/></svg></button>"],
  'trace': ["<button type=\"button\">Share</button>"],
  pointer: ["<h2>Films</h2><a href=\"/film\" data-pointer=\"Play\">Trailer</a>"],
  tug: ["<button><span>Contact</span></button>"],
  glimpse: ["<a href=\"/sea\">Sea<img src=\"/photos/wave.webp\" alt=\"\"></a>"],
  trail: ["<img src=\"/photos/wave.webp\" alt=\"\"><img src=\"/photos/tiger.webp\" alt=\"\"><h2>Festival</h2>"],
  peek: ["<div>Day</div><div>Night</div>"],
  wake: ["<img src=\"/photos/wave.webp\" alt=\"Ocean\">"],
  roam: ["<a href=\"/sea\"><img src=\"/photos/wave.webp\" alt=\"Ocean\"></a>"],
  sideways: ["<img width=\"560\" src=\"/photos/volcano.webp\" alt=\"The crater\"><img width=\"560\" src=\"/photos/wave.webp\" alt=\"Breakwater\">"],
  sidebar: ["<nav><a href=\"/shop\" aria-current=\"page\">Shop</a></nav><main>Orders</main>"],
  bento: ["<article><button>Ravi</button><p>Bengal tiger</p></article>"],
  chapters: ["<article><img src=\"/photos/night-seat.webp\" alt=\"Seat\">Vienna</article><article><img src=\"/photos/night-bunk.webp\" alt=\"Bunk\">Venice</article>"],
  curtain: ["<main>Work</main><footer>Contact</footer>"],
  squish: ["<h2 data-squish-avoid=\"\">Go on, squish it.</h2>"],
  canopy: ["<header><a href=\"/\">Norda</a><nav><a href=\"/trips\">Trips</a></nav></header>"],
  spill: ["<button>Save a place</button>"],
  reveal: ["<p>First light</p><p>Cabin nights</p>"],
  split: ["<img src=\"/photos/cabin-2x.webp\" alt=\"Cabin under the northern lights\"><img src=\"/photos/ice-cave.webp\" alt=\"Ice cave lit from inside\">"],
  fold: ["<details><summary>Can I come alone?</summary>Yes.</details>"],
  drift: ["<img src=\"/photos/cabin-2x.webp\" alt=\"Cabin under the northern lights\">"],
  badge: ['<div>Studio guest</div>', '<div slot="back">Main stage</div>'],
  arc: ['balloons','jellyfish','eruption','lorikeet','cabin-2x'].map(name=>`<img src="/photos/${name}.webp" alt="${name}">`),
  bubble: ['<button>Home</button>', '<button>Albums</button>', '<button>Favorites</button>'],
  dock:icons,
  orbit:['<button>Choose Pro</button>'],
  counter: ['$24,860'],
  stack: ['balloons','jellyfish','eruption','lorikeet','cabin-2x'].map(name=>`<img src="/photos/${name}.webp" alt="${name}">`),
}
// Aurora and Dots show no headline in the preview. The code still shows where content goes.
const placeholders = {aurora:'<h2>Stay curious</h2>', dots:'<h2>Make waves</h2>'}
const samples = {
  default:'40', unit:'%', swatches:'#52ffc9 #9652ed #2962dc',
  'strap-text':'STUDIO',
  '--holo-image':'linear-gradient(gold, violet)',
  '--rdev-accent':'#ff7a4d', '--rdev-error':'#ff8f8f', '--rdev-success':'#7fe0b8',
  'aria-label':'Switch the photo', angle:'30', message:'Enter a valid email address.'
}
export const isFlag = row => row[2] === 'attribute present'
export const isSlot = row => row[0].startsWith('slot')
const isCss = row => row[0].startsWith('--') || row[2] === 'CSS property'
export const sample = row => isFlag(row) ? '' : samples[row[0]] ?? row[3]

export const componentName = key => key === 'fragment' ? 'FragmentCard' : key.replace(/(^|-)(\w)/g, (_, dash, letter) => letter.toUpperCase())

function reactProp(row, value) {
  if (isFlag(row)) return row[1]
  // Props that wrap a CSS variable take plain numbers. The list offset is positive in React.
  const number = /^-?[\d.]+(px|ms|%)?$/.test(value) && row[1] !== 'area'
  if (!number) return `${row[1]}="${value}"`
  const amount = parseFloat(value)
  return `${row[1]}={${row[1] === 'offset' ? Math.abs(amount) : amount}}`
}

// Layout belongs to the example, outside the element's shadow root.
const pairStyle = key => `rdev-${key} { width:min(100%,440px); border-radius:5px }
rdev-${key} img:not([slot]) { aspect-ratio:1.55; object-fit:cover }`
const sceneStyles = {
  aurora:'rdev-aurora { display:grid; align-items:end; min-height:420px; padding:40px; background:#0c162a; color:white }',
  dots:'rdev-dots { display:grid; align-items:end; min-height:420px; padding:40px; background:#0c162a; color:white }',
  flow:`rdev-flow { display:grid; align-items:end; min-height:420px; padding:40px; background:#0c162a; color:#eef3fb }
rdev-flow h2 { margin:0; max-width:11ch; font:500 40px/1.08 system-ui; letter-spacing:-.04em }`,
  'card-fan':`rdev-card-fan rdev-holo { width:100%; border-radius:12px; box-shadow:0 16px 34px -12px #01030acc }
rdev-card-fan img { aspect-ratio:5 / 7; object-fit:cover }`,
  fragment:'rdev-fragment { width:min(53%,258px) }',
  diorama:'rdev-diorama { width:min(72%,390px) }',
  raster:'rdev-raster { width:min(76%,420px) }',
  autoplay:`.filters { max-width:420px; padding:24px; color:white; background:#101a2e }
.filters img { display:block; width:100%; aspect-ratio:16 / 9; object-fit:cover; border-radius:18px }
.filters label, .filters input { display:block; width:100%; margin-top:12px }`,
  aperture:pairStyle('aperture'), lenticular:pairStyle('lenticular'), peel:pairStyle('peel'),
  slats:'rdev-slats { width:min(100%,400px) }',
  prism:'rdev-prism { width:min(100%,420px); border-radius:8px }',
  seam:`rdev-seam { max-width:860px }
rdev-seam img { width:100%; height:clamp(156px,24vw,300px); object-fit:cover; border-radius:3px }`,
  spotlight:`.beam { background:#121b2b }
rdev-spotlight { padding:12px; font:italic 500 clamp(3.75rem,2rem + 5vw,8rem)/.91 Georgia,serif; letter-spacing:-.075em }`,
  halftone:`rdev-halftone { width:min(100%,440px); border-radius:12px }
.ink-print { display:block; padding:.6em; background:#f2e9d5; color:#242124; font:900 clamp(3rem,10vw,6rem)/1 system-ui }`,
  glow:`rdev-glow { max-width:700px; grid-template-columns:repeat(5,minmax(0,1fr)); gap:14px }
.glow-card { grid-column:span 3; padding:22px; border:1px solid #2a3855; border-radius:16px; background:#131d31; color:#eef3fb; font:14px/1.5 system-ui }
.glow-card:is(:nth-child(2),:nth-child(3)) { grid-column:span 2 }
.glow-card svg { width:24px; height:24px; color:var(--glow-color,#ff7a4d) }
.glow-card p { color:#b4c1d8 }
@media(max-width:540px) { .glow-card:nth-child(n) { grid-column:1/-1 } }`,
  holo:`rdev-holo { width:min(100%,290px); border-radius:4.6% / 3.3% }
.collectible { container-type:inline-size; position:relative; aspect-ratio:5/7; background:linear-gradient(150deg,#f0d79a,#a8793c,#f3dda6,#8c6230); color:#f1ecd9; font-family:system-ui }
.collectible::before { content:''; position:absolute; inset:3.4cqi; background:linear-gradient(160deg,#1f4a3d,#0d211c) }
.collectible > * { position:absolute; inset-inline:7.5cqi; display:flex; justify-content:space-between; align-items:center }
.collectible-name { top:5cqi; font-size:8cqi }
.collectible svg { width:1em; fill:#e6cb8b }
.collectible-name path { fill:#12352a }
.collectible img { top:18cqi; width:85cqi; height:78cqi; object-fit:cover }
.collectible-kind { top:99cqi; font-size:4.5cqi }
.collectible p { top:108cqi; margin:0; font-size:5cqi }
.collectible-foot { bottom:6cqi; font-size:4cqi }`,
}

function sceneLines(markup, react) {
  if (!react) return markup.split('\n')
  return markup.replace(/<[^>]+>/g, tag => tag
    .replace('srcset=', 'srcSet=').replaceAll('rdev-holo', 'Holo').replace('class=', 'className=').replace('tabindex="0"', 'tabIndex={0}')
    .replace(/stroke-(width|linecap|linejoin)/g, (_, key) => 'stroke' + key[0].toUpperCase() + key.slice(1))
    .replace(/style="--glow-color: (#[a-f0-9]+)"/, 'style={{...{"--glow-color":"$1"}}}')
    .replace(/^<(img|br)(.*?)>$/, '<$1$2 />')).split('\n')
}

// Examples are written as HTML. JSX names some attributes differently and closes every tag.
const jsx = line => line.replace(/<!--(.*?)-->/g, '{/*$1*/}').replace(/<[^!>][^>]*>/g, tag => tag
  .replace(' class=', ' className=').replace(' for=', ' htmlFor=').replace(' tabindex=', ' tabIndex=').replace(' crossorigin=', ' crossOrigin=')
  .replace(/ stroke-(width|linecap|linejoin)=/g, (_, name) => ' stroke' + name[0].toUpperCase() + name.slice(1) + '=')
  .replace(/^<(img|br|hr|input)\b([^>]*?) ?\/?>$/, '<$1$2 />'))

// `element` in a script stands for the custom element. Each technology reaches it in its own way.
function connect(key, technology, {before = [], script}) {
  const name = key.replace(/-(\w)/g, (_, letter) => letter.toUpperCase())
  const reach = name + {HTML:'', React:'.current', Vue:'.value', Svelte:''}[technology]
  const listeners = []
  const markup = before.map(line => line.replace(/(<[\w-]+[^>]*?class="([\w-]+)"[^>]*?) @(\w+)="(\w+)"/, (_, tag, target, event, run) => {
    if (technology === 'HTML') listeners.push(`document.querySelector('.${target}').addEventListener('${event}', ${run})`)
    return tag + {HTML:'', React:` on${event[0].toUpperCase() + event.slice(1)}={${run}}`, Vue:` @${event}="${run}"`, Svelte:` on${event}={${run}}`}[technology]
  }))
  if (!script) return {markup, script:[], attribute:''}
  const find = {HTML:`const ${name} = document.querySelector('rdev-${key}')`, React:`const ${name} = useRef(null)`, Vue:`const ${name} = ref(null)`, Svelte:`let ${name}`}[technology]
  return {
    markup, script:[find, '', ...script.map(line => line.replace(/\belement\b/g, reach)), ...(listeners.length ? ['', ...listeners] : [])],
    attribute:{HTML:'', React:`ref={${name}}`, Vue:`ref="${name}"`, Svelte:`bind:this={${name}}`}[technology]
  }
}

const read = (key, values) => examples[key](name =>
  values.get(name) ?? String(panels[key].controls.find(control => control.name === name).default))
// The HTML inside the element, with default settings.
export const insides = key => (content[key] ?? read(key, new Map()).children).join('')

function shortExample(key, technology, values, settings) {
  const parts = read(key, values)
  const {markup, script, attribute} = connect(key, technology, parts)
  const react = technology === 'React'
  const tag = react ? componentName(key) : `rdev-${key}`
  const write = react ? jsx : line => line
  const pad = (depth, lines) => lines.map(([text, name]) => [text && ' '.repeat(depth) + text, name])
  const plain = lines => lines.map(line => [line])
  const open = [...(attribute ? [['  ' + attribute]] : []), ...settings]
  const element = [
    ...plain(markup.map(write)),
    ...(open.length ? [['<' + tag], ...open, ['>']] : [[`<${tag}>`]]),
    ...pad(2, plain(parts.children.map(write))), [`</${tag}>`]
  ]
  const css = pad(2, plain(parts.css.split('\n')))
  const load = `import '@rdev-studio/styles/${key}'`
  if (react) return [
    ...plain([...(script.length ? ["import { useRef } from 'react'"] : []), `import { ${tag} } from '@rdev-studio/styles/react'`, '', 'export default function Example() {']),
    ...pad(2, plain(script)), ...(script.length ? [['']] : []),
    ...plain(['  return (', '    <>', '      <style>{`']), ...pad(6, css), ['      `}</style>'], [''],
    ...pad(6, element), ...plain(['    </>', '  )', '}'])
  ]
  const style = [['<style>'], ...css, ['</style>'], ['']]
  const vue = technology === 'Vue'
  const head = [[{HTML:'<script type="module">', Vue:'<script setup>', Svelte:'<script>'}[technology]], ...pad(2, plain([...(vue && script.length ? ["import { ref } from 'vue'"] : []), load, ...(script.length ? ['', ...script] : [])])), ['</script>'], ['']]
  return vue ? [...head, ['<template>'], ...pad(2, element), ['</template>'], [''], ...style.slice(0, -1)] : [...head, ...style, ...element]
}

export function example(key, technology, values) {
  // Copied code has to work anywhere, so photos get full addresses.
  return exampleLines(key, technology, values).map(([line, name]) => [assetUrls(line), name])
}

function exampleLines(key, technology, values) {
  const rows = properties[key].filter(row => values.has(row[0]))
  const react = technology === 'React'
  const tag = react ? componentName(key) : `rdev-${key}`
  let children = content[key] ?? image
  if (react && ['range','color'].includes(key)) children = children.map(line => line.replace(' value=', ' defaultValue='))
  if (key === 'dock' && values.get('colorful')) children = icons.map((icon,i) =>
    icon.replace('<button ', react ? `<button style={{'--dock-item': '${colors[i]}'}} ` : `<button style="--dock-item: ${colors[i]}" `))
  children = contentCode(key, values) ?? children
  if (key === 'counter') {
    const decimals = Number(values.get('decimals') || 0)
    const number = new Intl.NumberFormat(values.get('locale') || 'en', {
      minimumFractionDigits:decimals, maximumFractionDigits:decimals
    }).format(values.get('value') || 24860)
    children = [(values.get('prefix') || '') + number + (values.get('suffix') || '')]
  }
  if (key === 'press' || key === 'bevel') {
    const photo = values.get('photo') ?? edits[key].controls[0].default
    children = [`<img src="/photos/${escapeField(photo)}.webp" alt="${photos[photo]}">`]
  }
  if (key === 'autoplay') children = filters.map(([name, label, min, max, start, stops]) =>
    `<label>${label} <output>${react ? '{levels.' + name + '}' : start}</output><input name="${name}" type="range" min="${min}" max="${max}" step="0.01" value="${start}" data-autoplay="${stops}"></label>`
      .replace(' value=', react ? ' defaultValue=' : ' value='))
  const parts = fieldParts(key, values, react)
  const scene = edits[key]?.markup
  const inner = scene ? sceneLines(scene(values) || placeholders[key], react) : parts?.[1] ?? children.map(line => react ? line.replace('commandfor=', 'commandFor=').replace(' autofocus ', ' autoFocus ').replace(/stroke-width=/g,'strokeWidth=').replace(/<(input|img|hr)([^>]*)>/g, '<$1$2 />') : line)
  const attributes = [], styles = []
  for (const row of rows) {
    const value = values.get(row[0])
    if (key === 'autoplay' && row[0] === 'label' || row[0] === 'message' || row[0] === 'aria-label') attributes.push([`${row[0]}="${escapeField(value)}"`, row[0]])
    else if (react && row[1]) attributes.push([reactProp(row, value), row[0]])
    else if (!isCss(row)) attributes.push([isFlag(row) ? row[0] : `${row[0]}="${value}"`, row[0]])
    else styles.push([react ? `${row[0].startsWith('--') ? `'${row[0]}'` : row[0]}: '${value}',` : `${row[0]}: ${value};`, row[0]])
  }
  const lines = attributes.map(([text, name]) => ['  ' + text, name])
  if (styles.length) lines.push([react ? '  style={{' : '  style="'], ...styles.map(([text, name]) => ['    ' + text, name]), [react ? '  }}' : '  "'])
  if (examples[key]) return shortExample(key, technology, values, lines)
  const indent = (list, depth) => list.map(([text, name]) => [' '.repeat(depth) + text, name])
  const element = [...(lines.length ? [['<' + tag], ...lines, ['>']] : [[`<${tag}>`]]), ...inner.map(line => ['  ' + line]), [`</${tag}>`]]
  if (parts) {
    if (key === 'receipt' && !react) {
      // An empty Receipt must have no whitespace children.
      const close = element.pop()
      element.at(-1)[0] += close[0]
    }
    element.unshift(...parts[0].split('\n').map(text => [text]))
    if (parts[2]) element.push([parts[2]])
    if (key === 'receipt') return receiptExample(technology, element, values.get('confirmation') ?? edits.receipt.controls.at(-1).default)
    element.splice(0, element.length, ['<form>'], ...indent(element, 2), ['</form>'])
  }
  if (key === 'spotlight') element.splice(0, element.length, [react ? '<div className="beam">' : '<div class="beam">'], ...indent(element, 2), ['</div>'])
  const autoplay = key === 'autoplay'
  const paint = ['  function paint(event) {', '    const demo = event.currentTarget', '    demo.querySelector("img").style.filter = [...demo.querySelectorAll("input")].map(input => {',
    '      input.previousElementSibling.textContent = input.value', '      return input.name + "(" + input.value + ")"', '    }).join(" ")', '  }'].map(line => [line])
  if (autoplay) {
    const handler = {
      React:' onInput={event => { const input = event.target; if (!(input instanceof HTMLInputElement)) return; setLevels({...levels, [input.name]:input.valueAsNumber}) }}',
      Vue:' @input="paint"', Svelte:' oninput={paint}', HTML:''
    }[technology]
    const filter = react ? ' style={{filter:Object.entries(levels).map(([k,v]) => k + "(" + v + ")").join(" ")}}' : ''
    element.splice(0, element.length, [`<div ${react ? 'className' : 'class'}="filters"${handler}>`],
      [`  <img src="/photos/lorikeet.webp" alt="Rainbow lorikeet"${filter}${react ? ' /' : ''}>`], ...indent(element,2), ['</div>'])
    if (technology === 'HTML') element.push(['<script type="module">'], ...paint, ['  document.querySelector(".filters").addEventListener("input", paint)'], ['</script>'])
  }
  const css = ['echo','ripple'].includes(key)
    ? `rdev-${key} { display:block; padding:16px; background:#101a2e; color:${values.get('ink') ?? (key === 'echo' ? '#f9ece0' : '#cde8e8')}; font:${key === 'echo' ? '700' : 'italic 540'} clamp(3rem,9vw,7rem)/1.2 Georgia,serif; letter-spacing:-.065em }`
    : sceneStyles[key]
  const style = css ? [['<style>'], ...indent(css.split('\n').map(line => [line]), 2), ['</style>']] : []
  if (css && react) element.splice(0, element.length, ['<>'], ['  <style>{`'], ...style.slice(1,-1), ['  `}</style>'], ...indent(element, 2), ['</>'])
  const fan = key === 'card-fan'
  if (react) return [...(autoplay ? [["import { useState } from 'react'"]] : []), [`import { ${tag}${fan ? ', Holo' : ''} } from '@rdev-studio/styles/react'`], [''], ['export default function Example() {'], ...(autoplay ? [['  const [levels, setLevels] = useState({brightness:1, contrast:1, saturate:1})']] : []), ['  return ('], ...indent(element, 4), ['  )'], ['}']]
  const load = `  import '@rdev-studio/styles/${key}'` + (fan ? `\n  import '@rdev-studio/styles/holo'` : '')
  if (technology === 'Vue') return [['<script setup>'], [load], ...(autoplay ? paint : []), ['</script>'], [''], ['<template>'], ...indent(element, 2), ['</template>'], ...style]
  if (technology === 'HTML') return [...(key === 'transition' ? [['<style>@view-transition { navigation: auto; }</style>']] : []), ['<script type="module">'], [load], ['</script>'], [''], ...style, ...element]
  return [['<script>'], [load], ...(autoplay ? paint : []), ['</script>'], [''], ...style, ...element]
}

function receiptExample(technology, element, confirmation) {
  const lines = text => text.split('\n').map(line => [line])
  if (technology === 'React') return [
    ...lines(`import { useState } from 'react'
import { Receipt, FieldNote } from '@rdev-studio/styles/react'

const save = async (name = '') => sessionStorage.setItem('rdev-demo-preset', name)

export default function Example({ savePreset = save } = {}) {
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  function clear() {
    setMessage('')
    setError('')
  }

  return (
    <form onChange={clear} onReset={clear} onSubmit={async event => {
      event.preventDefault()
      clear()
      const name = String(new FormData(event.currentTarget).get('preset'))
      setSaving(true)
      try {
        await savePreset(name)
        setMessage(${JSON.stringify(confirmation).replaceAll('<', '\\u003c')}.replaceAll('{name}', () => name))
      } catch {
        setError('Saving failed. Try again.')
      } finally {
        setSaving(false)
      }
    }}>`),
    ...element.map(([text, name]) => ['      ' + text, name]),
    ...lines(`      {error && <p role="alert">{error}</p>}
    </form>
  )
}`),
  ]
  const html = technology === 'HTML'
  const vue = technology === 'Vue'
  const events = vue ? '@submit="save" @input="clear" @reset="clear"' : 'onsubmit={save} oninput={clear} onreset={clear}'
  const script = html ? `<script type="module">
  import '@rdev-studio/styles/field-note'
  import '@rdev-studio/styles/receipt'
  const form = document.querySelector('#preset').form
  form.addEventListener('submit', save)
  form.addEventListener('input', clear)
  form.addEventListener('reset', clear)` : `<script${vue ? ' setup' : ''}>
  import '@rdev-studio/styles/field-note'
  import '@rdev-studio/styles/receipt'`
  return [
    ...lines(`${script}
  function clear(event) {
    event.currentTarget.querySelector('rdev-receipt').textContent = ''
  }
  function save(event) {
    event.preventDefault()
    const form = event.currentTarget
    const field = form.elements.namedItem('preset')
    const receipt = form.querySelector('rdev-receipt')
    clear(event)
    try {
      sessionStorage.setItem('rdev-demo-preset', field.value)
      receipt.textContent = form.dataset.message.replaceAll('{name}', () => field.value)
    } catch {
      field.setCustomValidity('Saving is not available in this tab.')
      field.reportValidity()
      field.setCustomValidity('')
    }
  }
</script>
${vue ? '<template>' : ''}
<form data-message="${escapeField(confirmation)}"${html ? '' : ' ' + events}>`),
    ...element.map(([text, name]) => ['  ' + text, name]), ['</form>'], ...(vue ? [['</template>']] : []),
  ]
}
