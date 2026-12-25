import {rememberStage} from './stackblitz.js'
import {effectUrl, galleryBack, galleryUrl, readRoute} from './routes.js'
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
if (selected === 'hero') await import('../elements/sections/heroes.js')
behaviors[path]?.connect($('.stage'))
connectSide($('.side'), current)

// The plain Button and Card point to the ones with an effect, and those point back.
const [text, title, url] = {
  button:['Want one with an effect?', 'Button effects', galleryUrl({category:'buttons'})],
  card:['Want one with an effect?', 'Card effects', galleryUrl({category:'cards'})]
}[selected] ?? {
  buttons:['Need a plain button?', 'Button', effectUrl('button')],
  cards:['Need a plain card?', 'Card', effectUrl('card')]
}[current.category] ?? []
if (text) {
  const related = document.createElement('p')
  related.className = 'related'
  related.innerHTML = `${text} <a href="${url}">See ${title}</a>`
  $('#detail .intro > p').after(related)
}

// A long name such as Combobox gets smaller letters instead of a break inside the word.
const name = $('.title-row h1')
function fitName() {
  name.style.cssText = 'overflow-wrap:normal; min-width:0'
  const room = name.clientWidth, width = name.scrollWidth
  if (width <= room) return
  let size = Math.floor(parseFloat(getComputedStyle(name).fontSize) * room / width)
  // Letters do not shrink evenly in every system, so the first guess can be a little too wide.
  do name.style.fontSize = size + 'px'
  while (name.scrollWidth > name.clientWidth && --size > 20)
}
document.fonts.load(getComputedStyle(name).font, name.textContent).then(fitName, fitName)
// The page is still hidden here, so the first width arrives later.
let room
new ResizeObserver(([{contentRect}]) => {
  if (contentRect.width === room) return
  room = contentRect.width
  requestAnimationFrame(fitName)
}).observe(name.parentElement)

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
