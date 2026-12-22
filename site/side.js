import {effectUrl} from './routes.js'
import {effects, categories} from './catalog.js'

// All effects by category, with the open effect in view.
export function connectSide(side, current) {
  side.querySelector('rdev-fold').outerHTML = `<rdev-fold>${Object.entries(categories).map(([id, name]) =>
    `<details${id === current.category ? ' open' : ''}><summary>${name}</summary><ul>${effects.filter(effect => effect.category === id).map(({slug, title}) =>
      `<li><a href="${effectUrl(slug)}"${slug === current.slug ? ' aria-current="page"' : ''}>${title}</a></li>`).join('')}</ul></details>`).join('')}</rdev-fold>`
  document.addEventListener('page-shown', () => {
    const {offsetLeft, offsetTop} = side.querySelector('[aria-current]')
    side.scrollTo({left:offsetLeft - 24, top:offsetTop - side.clientHeight / 2, behavior:'instant'})
  }, {once:true})
}
