import './fonts.css'
import '../elements/index.js'
import '../elements/sections/company.js'
import '../elements/sections/shop.js'
import '../elements/sections/club.js'
import '../elements/sections/desk.js'
import '../elements/flap.js'
import {drawSection, isSection} from './demos/sections.js'
import {sections, firstLayout} from './sections.js'

const scripts = import.meta.glob('../examples/{sections,pages}/**/*.js', {eager:true})
let main = document.querySelector('main')
const style = document.head.appendChild(document.createElement('style'))
let shown, disconnect, now, next, waiting

// Only a new layout rebuilds the section. New colors leave typed text and open answers alone.
window.draw = (kind, values) => {
  // In Safari the script may run before the frame has a size, and everything would be measured twice.
  if (!innerWidth) {
    if (!waiting) requestAnimationFrame(() => { const last = waiting; waiting = null; window.draw(...last) })
    waiting = [kind, values]
    return
  }
  const {layout, html, css, look, tag} = drawSection(kind, values)
  style.textContent = css
  // The page below a short section takes the same paper.
  document.documentElement.style.background = values.get('--rdev-paper') ?? ''
  now = {kind, values, layout}
  const path = kind + '/' + layout, {query, hash} = next ?? {}
  // Another look turns over what is already there.
  const wear = () => { const box = main.querySelector(tag); look ? box.setAttribute('look', look) : box.removeAttribute('look'); if (look) document.documentElement.style.background = getComputedStyle(box).getPropertyValue('--rdev-ground') }
  if (shown === path && !next) return wear()
  shown = path
  next = null
  disconnect?.()
  // A whole site brings its own <main>.
  if (sections[kind].site && main.localName === 'main') {
    const box = document.createElement('div')
    main.replaceWith(box)
    main = box
  }
  // A site reads the address of its page, here the one of the link.
  main.innerHTML = query ? html.replace(/<rdev-[\w-]+/, `$& data-address="${query.replace(/[^\w?=&-]/g, '')}"`) : html
  wear()
  scrollTo(0, 0)
  disconnect = scripts[`../examples/${sections[kind].site ? 'pages' : 'sections'}/${path}.js`]?.connect(main.firstElementChild, new URLSearchParams(query))
  if (hash) main.querySelector(hash)?.scrollIntoView()
}

// The forms of an example lead nowhere. Links only work between the pages of one site.
document.addEventListener('click', event => {
  const link = event.target.closest('a')
  if (!link || event.defaultPrevented) return
  event.preventDefault()
  if (!sections[now.kind].site) return
  const [, page, query, hash] = link.getAttribute('href').match(/^(?:(\w+)\.html)?(\?[^#]*)?(#[\w-]+)?/) ?? []
  if (!page) return hash && main.querySelector(hash)?.scrollIntoView()
  const layout = page === 'index' ? firstLayout(now.kind) : page
  next = {query, hash}
  const turn = window.parent !== window && window.parent.turnLayout
  if (layout !== now.layout && turn) turn(layout)
  else window.draw(now.kind, new Map([...now.values, ['layout', layout]]))
})
document.addEventListener('submit', event => event.preventDefault())

const {section, ...values} = Object.fromEntries(new URLSearchParams(location.search))
if (isSection(section)) {
  const safe = Object.entries(values).filter(([name, value]) => name === 'layout' || name === 'look' && /^flap( coal| pine)?$/.test(value) || /^--rdev-[\w-]+$/.test(name) && /^(#[\da-f]{6}|\d+px)$/i.test(value))
  window.draw(section, new Map(safe))
}
