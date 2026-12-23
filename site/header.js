import {connectMenu} from './menu.js'
import {connectPalette} from './palette.js'
import {connectLook} from './look.js'

const reduced = matchMedia('(prefers-reduced-motion: reduce)')

// The wave always plays to its end, also when the pointer leaves early.
function connectLogo(brand) {
  const play = () => { if (!reduced.matches) brand.classList.add('play') }
  const stop = event => { if (!event.target.nextElementSibling) brand.classList.remove('play') }
  brand.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') play() })
  brand.addEventListener('focus', () => { if (brand.matches(':focus-visible')) play() })
  brand.addEventListener('animationend', stop)
  brand.addEventListener('animationcancel', stop)
}

export function connectHeader(page) {
  for (const mark of document.querySelectorAll('.brand > .mark')) connectLogo(mark.parentElement)
  connectLook()
  connectMenu(page === 'themes' ? () => import('./menu-preview.js') : undefined)
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K'
  for (const key of document.querySelectorAll('.search kbd')) key.textContent = shortcut
  if (page !== 'gallery') connectPalette()
}
