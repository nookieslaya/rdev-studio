import './fonts.css'
import '../elements/index.js'
import {drawSection, isSection} from './demos/sections.js'

const scripts = import.meta.glob('../examples/sections/**/*.js', {eager:true})
const main = document.querySelector('main')
const style = document.head.appendChild(document.createElement('style'))
let shown, disconnect

// Only a new layout rebuilds the section. New colors leave typed text and open answers alone.
window.draw = (kind, values) => {
  const {layout, html, css} = drawSection(kind, values)
  style.textContent = css
  // The page below a short section takes the same paper.
  document.documentElement.style.background = values.get('--rdev-paper') ?? ''
  if (shown === kind + '/' + layout) return
  shown = kind + '/' + layout
  disconnect?.()
  main.innerHTML = html
  scrollTo(0, 0)
  disconnect = scripts[`../examples/sections/${shown}.js`]?.connect(main.firstElementChild)
}

// The links and forms of an example lead nowhere.
document.addEventListener('click', event => { if (event.target.closest('a')) event.preventDefault() })
document.addEventListener('submit', event => event.preventDefault())

const {section, ...values} = Object.fromEntries(new URLSearchParams(location.search))
if (isSection(section)) {
  const safe = Object.entries(values).filter(([name, value]) => name === 'layout' || /^--rdev-[\w-]+$/.test(name) && /^(#[\da-f]{6}|\d+px)$/i.test(value))
  window.draw(section, new Map(safe))
}
