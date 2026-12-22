import {assetUrls} from './cdn.js'
import {properties} from './props.js'

function copyStyle(node, live, key) {
  node.style.setProperty(key, live.style.getPropertyValue(key))
  if (!node.style.length) node.removeAttribute('style')
}

export function projectStage({markup, stage}) {
  // A separate document keeps custom elements inert even when parsing new content.
  const doc = document.implementation.createHTMLDocument()
  doc.body.innerHTML = markup
  const root = doc.body.firstElementChild
  root.querySelector('.frame')?.remove()
  const hosts = [...root.querySelectorAll('*')].filter(el => el.localName.startsWith('rdev-'))
  for (const host of hosts) {
    const tag = host.localName
    const index = [...root.querySelectorAll(tag)].indexOf(host)
    const live = stage.querySelectorAll(tag)[index]
    for (const [key, , type] of properties[tag.slice(5)]) {
      if (key.startsWith('--') || type === 'CSS property') copyStyle(host, live, key)
      else if (/^[\w-]+$/.test(key)) {
        if (live.hasAttribute(key)) host.setAttribute(key, live.getAttribute(key))
        else host.removeAttribute(key)
      }
    }
    if (tag === 'rdev-fragment') host.setAttribute('aria-label', live.getAttribute('aria-label'))
    if (tag === 'rdev-card-fan' && stage.fanValues) {
      // Export the requested width, never the size of the gallery stage.
      const hero = host.closest('.fan-hero')
      const target = hero ?? host
      if (hero) hero.removeAttribute('style')
      target.style.removeProperty('--fan-card')
      for (const [key, value] of stage.fanValues) if (key.startsWith('--')) target.style.setProperty(key, value)
    }
    if (host.matches('rdev-echo,rdev-ripple')) copyStyle(host, live, 'color')
    host.removeAttribute('data-colorful')
  }

  function sync(selector, apply) {
    const current = stage.querySelectorAll(selector)
    root.querySelectorAll(selector).forEach((el, i) => apply(el, current[i]))
  }
  sync('form[style]', (el, live) => {
    for (const key of [...el.style]) copyStyle(el, live, key)
  })
  sync('rdev-dock button', (el, live) => copyStyle(el, live, '--dock-item'))
  sync('rdev-bubble button', (el, live) => el.setAttribute('aria-pressed', live.getAttribute('aria-pressed')))
  sync('.dock h3,.bubble h3,rdev-receipt,.orbit button,.warp button,.contour button', (el, live) => {
    el.textContent = live.textContent
  })
  sync('.dock img,.bubble img', (el, live) => el.setAttribute('src', live.getAttribute('src')))
  sync('rdev-sidebar nav a', (link, live) => {
    if (live.hasAttribute('aria-current')) link.setAttribute('aria-current', live.getAttribute('aria-current'))
    else link.removeAttribute('aria-current')
  })
  sync('rdev-fold > details', (el, live) => el.toggleAttribute('open', live.hasAttribute('data-open')))
  sync('input', (el, live) => {
    if (el.closest('.preset-form')) return
    if (el.matches('[type=checkbox],[type=radio]')) el.toggleAttribute('checked', live.checked)
    else if (el.type !== 'file' && (live.value || el.hasAttribute('value'))) el.defaultValue = live.value
  })
  sync('option', (el, live) => el.toggleAttribute('selected', live.selected))
  for (const img of root.querySelectorAll('img')) {
    img.crossOrigin = 'anonymous'
    for (const key of ['src','srcset']) {
      if (img.hasAttribute(key)) img.setAttribute(key, assetUrls(img.getAttribute(key)))
    }
  }
  return {root, tags:[...new Set(hosts.map(host => host.localName.slice(5)))]}
}
