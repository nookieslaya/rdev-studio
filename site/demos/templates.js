import {writeSection} from './sections.js'
import {insides} from '../example.js'
import hero from '../../examples/sections/heroes/fan.html?raw'
import css from '../../effects/sections/heroes.css?raw'

// Two pages show something finished instead of a bare element.
export function mountTemplate(name) {
  const box = document.createElement('template')
  // The page has a heading of its own.
  box.innerHTML = name === 'hero' ? hero.replaceAll('h1>', 'h2>') : `<rdev-preset>${insides('preset')}</rdev-preset>`
  const el = box.content.firstElementChild
  if (name === 'hero') el.onclick = event => { if (event.target.closest('a')) event.preventDefault() }
  return el
}

export const heroFiles = values => ({
  'heroes.css':css.slice(css.indexOf('/* fan */')),
  get Usage() { return writeSection('hero', 'HTML', values) },
  get React() { return writeSection('hero', 'React', values) }
})
