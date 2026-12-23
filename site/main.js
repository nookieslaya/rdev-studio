import './look.css'
import './header.css'
import './fonts.css'
import './style.css'
import './gallery.css'
import '../examples/hero/hero.css'
import './site.css'
import './holo-card.css'
import './blocks.css'
import './home.css'
import {homeUrl, legacyUrl, readRoute} from './routes.js'
import {drawIcons} from './icons.js'
import {connectInstall} from './install.js'
import {connectHeader} from './header.js'

const redirect = legacyUrl(location.href)
if (redirect) location.replace(redirect)
else await showPage()

async function showPage() {
  const {page} = readRoute(location.href)
  // The demos look elements up by class, so only the current page stays in the document.
  for (const main of document.querySelectorAll('main')) if (main.id !== page) main.remove()
  document.body.dataset.page = page
  if (page === 'gallery') {
    document.title = 'Effect gallery · rdev/studio'
    document.querySelector('.site-nav > a').setAttribute('aria-current', 'page')
  }
  if (page !== 'detail') await import('../elements/index.js')
  drawIcons()
  // An effect page shows code in one place, under the preview.
  if (page === 'detail') {
    document.getElementById('install').remove()
    document.querySelector('.site-footer [href="#install"]').href = homeUrl() + '#install'
  } else connectInstall()
  connectHeader(page)
  if (page === 'gallery') (await import('./gallery.js')).connectGallery()
  else {
    if (page === 'home') (await import('./home.js')).connectHome()
    else if (page === 'detail') await import('./detail.js')
  }
  document.getElementById(page).hidden = false
  document.dispatchEvent(new Event('page-shown'))
  if (location.hash === '#install') document.getElementById('install').scrollIntoView()
}
