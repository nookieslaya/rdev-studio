import {connectMenu} from './menu.js'
import {connectPalette} from './palette.js'

export function connectHeader(page) {
  if (page === 'themes') document.querySelector('.site-nav [href="/themes/riftroom/"]').setAttribute('aria-current', 'page')
  connectMenu(page === 'themes' ? () => import('./menu-preview.js') : undefined)
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K'
  for (const key of document.querySelectorAll('.search kbd')) key.textContent = shortcut
  if (page !== 'gallery') connectPalette()
}
