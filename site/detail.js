import {rememberStage} from './stackblitz.js'
import {effectUrl, galleryUrl, galleryBack, readRoute} from './routes.js'
import {renderGuide} from './effect-guide.js'
import {connectSettings} from './settings.js'
import {initVariantDemo} from './demos/variants.js'
import {effects as catalog, categories, readOrder, recall, isFavourite, toggleFavourite} from './catalog.js'

const $=s=>document.querySelector(s)
const selected = readRoute(location.href).slug
const current = catalog.find(effect => effect.slug === selected)
const files = initVariantDemo(current)
// Save authored children before registration adds slots, copies and motion styles.
const behavior = selected === 'dialog' ? null : {fluid:'dialog', rotor:'dialog', orbit:'confirm', contour:'confirm'}[selected] ?? selected
const behaviors = import.meta.glob('./demos/behaviors/*.js', {eager:true})
const path = './demos/behaviors/' + behavior + '.js'
rememberStage($('.stage'), behaviors[path] && path)
await import('../elements/index.js')
behaviors[path]?.connect($('.stage'))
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

connectSettings($('.properties'), $('#source'), current, files)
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
