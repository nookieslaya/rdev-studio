import './fonts.css'
import '../elements/index.js'
import {drawSection, isSection} from './demos/sections.js'
import {sections, firstLayout} from './sections.js'

const scripts = import.meta.glob('../examples/{sections,pages}/**/*.js', {eager:true})
let main = document.querySelector('main')
const style = document.head.appendChild(document.createElement('style'))
let shown, disconnect, now, next

// Only a new layout rebuilds the section. New colors leave typed text and open answers alone.
window.draw = (kind, values) => {
  const {layout, html, css} = drawSection(kind, values)
  style.textContent = css
  // The page below a short section takes the same paper.
  document.documentElement.style.background = values.get('--rdev-paper') ?? ''
  now = {kind, values, layout}
  const path = kind + '/' + layout, {query, hash} = next ?? {}
  if (shown === path && !next) return
  shown = path
  next = null
  disconnect?.()
  // A whole site brings its own <main>.
  if (sections[kind].site && main.localName === 'main') {
    const box = document.createElement('div')
    main.replaceWith(box)
    main = box
  }
  main.innerHTML = html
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
  if (layout !== now.layout && window.turn) window.turn(layout)
  else window.draw(now.kind, new Map([...now.values, ['layout', layout]]))
})
document.addEventListener('submit', event => event.preventDefault())

const {section, ...values} = Object.fromEntries(new URLSearchParams(location.search))
if (isSection(section)) {
  const safe = Object.entries(values).filter(([name, value]) => name === 'layout' || /^--rdev-[\w-]+$/.test(name) && /^(#[\da-f]{6}|\d+px)$/i.test(value))
  window.draw(section, new Map(safe))
}
