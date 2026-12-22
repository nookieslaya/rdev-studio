import {rememberStage} from './stackblitz.js'
import {effectUrl, galleryBack, readRoute} from './routes.js'
import {renderGuide} from './effect-guide.js'
import {connectSettings} from './settings.js'
import {initVariantDemo} from './demos/variants.js'
import {connectSide} from './side.js'
import {effects as catalog, readOrder, recall, isFavourite, toggleFavourite} from './catalog.js'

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
connectSide($('.side'), current)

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
renderGuide($('#guide'), selected)

// The code grows and the preview makes room for it.
const grow = document.createElement('rdev-press-button')
grow.innerHTML = '<button type="button" aria-expanded="false" aria-controls="settings-example">Show more</button>'
grow.firstElementChild.onclick = ({currentTarget:button}) => {
  const open = $('.workspace').classList.toggle('open')
  button.setAttribute('aria-expanded', open)
  button.textContent = open ? 'Show less' : 'Show more'
}
$('#code-title').after(grow)
