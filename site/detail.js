import {rememberStage} from './stackblitz.js'
import {effectUrl, galleryUrl, galleryBack, readRoute} from './routes.js'
import {renderGuide} from './effect-guide.js'
import {connectSettings} from './settings.js'
import {connectCopy} from './copy.js'
import {highlight, languageOf} from './highlight.js'
import {initVariantDemo, variantNames} from './demos/variants.js'
import {initFlow} from './demos/flow-demo.js'
import {initAutoplay} from './demos/autoplay-demo.js'
import {initMaterialDemo} from './demos/material-demo.js'
import {initLenticular} from './demos/lenticular-demo.js'
import {initAperture} from './demos/aperture-demo.js'
import {initPeel} from './demos/peel-demo.js'
import {initSeam} from './demos/seam-demo.js'
import {initPreset} from './demos/preset-demo.js'
import {initFormEffect} from './demos/form-effects-demo.js'
import {initRipple} from './demos/ripple-demo.js'
import {initEcho} from './demos/echo-demo.js'
import {initSlats} from './demos/slats-demo.js'
import {initSelectMotion} from './demos/select-demo.js'
import {initRaster} from './demos/raster-demo.js'
import {initDiorama} from './demos/diorama-demo.js'
import {initPrism} from './demos/prism-demo.js'
import {initSpotlight} from './demos/spotlight-demo.js'
import {initCardFan} from './demos/card-fan-demo.js'
import {initHero} from './demos/hero-demo.js'
import {initGlow} from './demos/glow-demo.js'
import {initFragment} from './demos/fragment-demo.js'
import {initHolo} from './demos/holo-demo.js'
import {effects as catalog, categories, readOrder, recall, isFavourite, toggleFavourite} from './catalog.js'

const $=s=>document.querySelector(s)
const demos = new Map([['flow', initFlow], ['autoplay', initAutoplay], ['glow', initGlow], ['card-fan', initCardFan], ['hero', initHero], ['fragment', initFragment], ['holo', initHolo], ['lenticular', initLenticular], ['aperture', initAperture], ['peel', initPeel], ['seam', initSeam], ['preset', initPreset], ['spotlight', initSpotlight], ['prism', initPrism], ['slats', initSlats], ['echo', initEcho], ['ripple', initRipple], ['diorama', initDiorama], ['raster', initRaster], ['select-motion', initSelectMotion]])
for (const slug of ['bevel', 'press', 'halftone']) demos.set(slug, () => initMaterialDemo(slug))
for (const slug of ['signature', 'check-trace', 'scale', 'field-note', 'receipt', 'file-drop', 'magnet']) demos.set(slug, () => initFormEffect(slug))
const selected = readRoute(location.href).slug
const current = catalog.find(effect => effect.slug === selected)
for (const name of variantNames) demos.set(name, () => initVariantDemo(current))
const files = demos.get(selected)()
// Save authored children before registration adds slots, copies and motion styles.
const behavior = selected === 'dialog' ? null : {fluid:'dialog', rotor:'dialog', orbit:'confirm', contour:'confirm'}[selected] ?? selected
const behaviors = import.meta.glob('./demos/behaviors/*.js', {eager:true})
const path = './demos/behaviors/' + behavior + '.js'
rememberStage($('.stage'), behaviors[path] && path)
await import('../elements/index.js')
behaviors[path]?.connect($('.stage'))
const reactExamples = {
  ripple: ['Ripple', 'radius={120} strength={16}', '<h2>High tide.</h2>'],
  echo: ['Echo', 'radius={84} spread={6}', '<h2>Reverb.</h2>'],
  spotlight: ['Spotlight', 'radius={100} color="#42bf75"', '<h2>Light and shade</h2>'],
  diorama: ['Diorama', 'tilt={14} depth={24}', '<img src="/photo.webp" alt="Forest" />'],
  raster: ['Raster', 'cell={12} radius={68}', '<img src="/photo.webp" alt="Rainbow lorikeet" />'],
  prism: ['Prism', 'angle={45} band={100}', '<img src="/architecture.jpg" alt="Architecture" />'],
  slats: ['Slats', 'orientation="vertical" count={9}', '<img src="/balloons.jpg" alt="Hot air balloons" />']
}
if (!Object.hasOwn(files, 'React')) {
const [component, props, content] = reactExamples[selected]
files.React ??= `import { ${component} } from '@rdev-studio/styles/react'

export default function Example() {
  return (
    <${component} ${props}>
      ${content}
    </${component}>
  )
}`
}
const selector = $('.codebar select')
selector.replaceChildren(...['Usage', 'React', ...Object.keys(files).filter(name => !['Usage', 'React'].includes(name))].map(name => new Option(name)))
$('.crumb-category').textContent = categories[current.category]
$('.crumb-category').href = galleryUrl({category:current.category})

// Follow the order the visitor last saw in the gallery.
const order = readOrder(selected)
const at = order.indexOf(selected)
for (const [selector, offset] of [['.previous', -1], ['.next', 1]]) {
  const neighbour = catalog.find(effect => effect.slug === order[(at + offset + order.length) % order.length])
  const link = $(selector)
  link.href = effectUrl(neighbour.slug)
  link.querySelector('span').textContent = neighbour.title
}
const back = recall('gallery-url')
$('.back').href = galleryBack(back)
const favourite = $('#detail .star')
const showFavourite = () => favourite.setAttribute('aria-pressed', isFavourite(selected))
favourite.onclick = () => { toggleFavourite(selected); showFavourite() }
showFavourite()

const code = $('#source code')
const source = () => highlight(code, files[selector.value], languageOf(selector.value))
if (files['gesture.js']) {
  // The host's style can change on every frame. Only settings change the example.
  $('.settings').addEventListener('input', source)
  $('.settings').addEventListener('click', source)
} else if (variantNames.includes(selected)) {
  new MutationObserver(source).observe($('.stage rdev-' + selected), {attributes:true})
}
selector.onchange = source
source()
connectCopy($('#copy'), code)
connectSettings($('.properties'), current)
renderGuide($('#guide'), selected, $('.hint span').textContent)
const tabs = [...document.querySelectorAll('.tabs [role="tab"]')]
function activateTab(active) {
  for (const tab of tabs) {
    const selected = active === tab
    tab.tabIndex = selected ? 0 : -1
    tab.setAttribute('aria-selected', String(selected))
    tab.classList.toggle('active', selected)
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected
  }
  if (active.id === 'show-code') source()
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateTab(tab))
  tab.addEventListener('keydown', event => {
    const positions = {ArrowLeft:(index + tabs.length - 1) % tabs.length, ArrowRight:(index + 1) % tabs.length, Home:0, End:tabs.length - 1}
    if (!Object.hasOwn(positions, event.key)) return
    event.preventDefault()
    const next = tabs[positions[event.key]]
    next.focus()
    activateTab(next)
  })
})
