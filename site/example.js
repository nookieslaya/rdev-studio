import {icons, colors} from './catalog.js'
import {properties} from './props.js'
import {contentCode} from './demos/content.js'
// The words of the Toss preview scene.
export const tossWords = 'Lemon, Ginger, Sea salt, Lime, Pink grapefruit, Mint, Yuzu, Blood orange, Basil, Passion fruit, Sour cherry, Peach, Honey, Coconut, Kiwi, Fig, Melon, Pear'
// Build copy-ready code for one element in every supported technology.
// Each line carries the setting it belongs to, so the page can point at it.
const image = ['<img src="/photo.webp" alt="What it shows">']
const pair = [...image, '<img slot="back" src="/second.webp" alt="What the other side shows">']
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
  toss: ["<button>Lemon</button><button>Ginger</button>"],
  roam: ["<a href=\"/sea\"><img src=\"/photos/wave.webp\" alt=\"Ocean\"></a>"],
  sideways: ["<img width=\"560\" src=\"/photos/volcano.webp\" alt=\"The crater\"><img width=\"560\" src=\"/photos/wave.webp\" alt=\"Breakwater\">"],
  sidebar: ["<nav><a href=\"/shop\" aria-current=\"page\">Shop</a></nav><main>Orders</main>"],
  bento: ["<article><button>Ravi</button><p>Bengal tiger</p></article>"],
  chapters: ["<article><img src=\"/photos/night-seat.webp\" alt=\"Seat\">Vienna</article><article><img src=\"/photos/night-bunk.webp\" alt=\"Bunk\">Venice</article>"],
  expand: ["<div><h2><span>Rise</span> <span>early</span></h2><img src=\"/photos/balloons.webp\" alt=\"Balloons\"><article>Cappadocia</article></div>"],
  curtain: ["<main>Work</main><footer>Contact</footer>"],
  squish: ["<h2 data-squish-avoid=\"\">Go on, squish it.</h2>"],
  canopy: ["<header><a href=\"/\">Norda</a><nav><a href=\"/trips\">Trips</a></nav></header>"],
  spill: ["<button>Save a place</button>"],
  reveal: ["<p>First light</p><p>Cabin nights</p>"],
  pile: ["<article>Sleep in</article><article>Walk out</article>"],
  split: ["<img src=\"/photos/cabin-2x.webp\" alt=\"Cabin under the northern lights\"><img src=\"/photos/ice-cave.webp\" alt=\"Ice cave lit from inside\">"],
  fold: ["<details><summary>Can I come alone?</summary>Yes.</details>"],
  drift: ["<img src=\"/photos/cabin-2x.webp\" alt=\"Cabin under the northern lights\">"],
  fluid: ['<h2>Sound wave</h2>'],
  beams: ['<h2>Silence in stereo</h2>'],
  badge: ['<div>Studio guest</div>', '<div slot="back">Main stage</div>'],
  arc: ['balloons','jellyfish','eruption','lorikeet','cabin-2x'].map(name=>`<img src="/photos/${name}.webp" alt="${name}">`),
  rotor: ['<span>draw</span>', '<span>inspire</span>', '<span>surprise</span>'],
  bubble: ['<button>Home</button>', '<button>Albums</button>', '<button>Favorites</button>'],
  contour:['<h2>Beyond the tree line</h2>'],
  warp:['<h2>Perseid night</h2>'],
  swell:['City after dark'],
  ticker:['<span>Wildlife ✳</span>', '<span>Forests ✳</span>', '<span>Oceans ✳</span>'],
  dock:icons,
  orbit:['<button>Choose Pro</button>'],
  lenticular:pair, aperture:pair, peel:pair,
  dots: ['<h2>Make waves</h2>'],
  aurora: ['<h2>Stay curious</h2>'],
  assemble: ['Everything in its place'],
  cipher: ['Secret signal'],
  counter: ['$24,860'],
  stack: ['balloons','jellyfish','eruption','lorikeet','cabin-2x'].map(name=>`<img src="/photos/${name}.webp" alt="${name}">`),
  flow:['<h1>Calm seas for busy teams</h1>'],
  autoplay:['<input type="range" min="0" max="100" aria-label="Warmth" data-autoplay="80 25">'],
  glow:['First', 'Second', 'Third'].map(name => `<article>${name} card</article>`),
  'card-fan':['first', 'second', 'third'].map(name => `<img src="/${name}.webp" alt="What it shows">`),
  seam:['<img src="/first.webp" alt="What it shows">', '<img src="/second.webp" alt="What it shows">'],
  spotlight:['<h2>Light and shade</h2>'], ripple:['<h2>High tide</h2>'], echo:['<h2>Reverb</h2>'],
  'select-motion':['<select name="format" aria-label="Format">', '  <option>WebP</option>', '  <option>PNG</option>', '</select>'],
  signature:['<input name="query" aria-label="Search">'],
  'check-trace':['<input type="checkbox" name="grid" aria-label="Show grid">'],
  magnet:['<label><input type="radio" name="size" value="S"> S</label>', '<label><input type="radio" name="size" value="M"> M</label>'],
  scale:['<input type="range" name="power" aria-label="Intensity">'],
  'field-note':['<input type="email" name="email" aria-label="Email" required>'],
  'file-drop':['<input type="file" name="attachment" aria-label="Attachment">'],
  receipt:['Changes saved.']
}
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

export function example(key, technology, values) {
  const rows = properties[key].filter(row => values.has(row[0]))
  const react = technology === 'React'
  const tag = react ? componentName(key) : `rdev-${key}`
  let children = content[key] ?? image
  if (react && ['range','color'].includes(key)) children = children.map(line => line.replace(' value=', ' defaultValue='))
  if (key === 'dock' && values.get('colorful')) children = icons.map((icon,i) =>
    icon.replace('<button ', react ? `<button style={{'--dock-item': '${colors[i]}'}} ` : `<button style="--dock-item: ${colors[i]}" `))
  // Toss shows the words typed in the Customize panel.
  const words = key === 'toss' && values.get('words')
  const headline = key === 'toss' && values.get('headline')
  if ((words && words !== tossWords) || (headline && headline !== 'Pulp!'))
    children = [`<strong data-fixed>${(headline || 'Pulp!').replace(/&/g, '&amp;')}</strong>`, ...(words || tossWords).split(',').map(w => w.trim()).filter(Boolean)
      .map(w => `<button>${w.replace(/&/g, '&amp;')}</button>`)]
  children = contentCode(key, values) ?? children
  if (key === 'counter') {
    const decimals = Number(values.get('decimals') || 0)
    const number = new Intl.NumberFormat(values.get('locale') || 'en', {
      minimumFractionDigits:decimals, maximumFractionDigits:decimals
    }).format(values.get('value') || 24860)
    children = [(values.get('prefix') || '') + number + (values.get('suffix') || '')]
  }
  const inner = children.map(line => react ? line.replace('commandfor=', 'commandFor=').replace(' autofocus ', ' autoFocus ').replace(/stroke-width=/g,'strokeWidth=').replace(/<(input|img|hr)([^>]*)>/g, '<$1$2 />') : line)
  const attributes = [], styles = []
  for (const row of rows) {
    const value = values.get(row[0])
    if (react && row[1]) attributes.push([reactProp(row, value), row[0]])
    else if (!isCss(row)) attributes.push([isFlag(row) ? row[0] : `${row[0]}="${value}"`, row[0]])
    else styles.push([react ? `${row[0].startsWith('--') ? `'${row[0]}'` : row[0]}: '${value}',` : `${row[0]}: ${value};`, row[0]])
  }
  const lines = attributes.map(([text, name]) => ['  ' + text, name])
  if (styles.length) lines.push([react ? '  style={{' : '  style="'], ...styles.map(([text, name]) => ['    ' + text, name]), [react ? '  }}' : '  "'])
  const element = [...(lines.length ? [['<' + tag], ...lines, ['>']] : [[`<${tag}>`]]), ...inner.map(line => ['  ' + line]), [`</${tag}>`]]
  const indent = (list, depth) => list.map(([text, name]) => [' '.repeat(depth) + text, name])
  if (react) return [[`import { ${tag} } from '@rdev-studio/styles/react'`], [''], ['export default function Example() {'], ['  return ('], ...indent(element, 4), ['  )'], ['}']]
  const load = `  import '@rdev-studio/styles/${key}'`
  if (technology === 'Vue') return [['<script setup>'], [load], ['</script>'], [''], ['<template>'], ...indent(element, 2), ['</template>']]
  // Plain HTML loads the built file, so it needs no bundler.
  if (technology === 'HTML') return [...(key === 'transition' ? [['<style>@view-transition { navigation: auto; }</style>']] : []), [`<script type="module" src="./lib/${key}.js"></script>`], [''], ...element]
  return [['<script>'], [load], ['</script>'], [''], ...element]
}
