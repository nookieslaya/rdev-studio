import {effectUrl, galleryUrl, readRoute} from './routes.js'
import {effects, categories} from './catalog.js'
import {mountEffect} from './mount.js'
import {play} from './play.js'

export function connectMenu() {
  const header = document.querySelector('header')
  const button = header.querySelector('.menu-button')
  const panel = header.querySelector('.menu-panel')
  const preview = panel.querySelector('.menu-preview')
  const stage = preview.querySelector('.tile-stage')
  const canHover = matchMedia('(hover: hover) and (pointer: fine)')
  const wide = matchMedia('(min-width: 1001px)')
  let timer
  let current
  let stopDemo = () => {}

  panel.querySelector('.menu-groups').innerHTML = Object.entries(categories).map(([id, name]) => {
    const items = effects.filter(effect => effect.category === id)
    return `<section data-group="${id}"><h2><a href="${galleryUrl({category:id})}">${name}<small>${items.length}</small></a></h2>
      <ul>${items.map(effect => `<li><a href="${effectUrl(effect.slug)}" data-slug="${effect.slug}">${effect.title}</a></li>`).join('')}</ul></section>`
  }).join('')
  const open = readRoute(location.href).slug
  panel.querySelector(`[data-slug="${open}"]`)?.setAttribute('aria-current', 'page')

  function show(effect) {
    if (effect === current || !wide.matches) return
    current = effect
    stopDemo()
    mountEffect(stage, effect)
    preview.querySelector(':scope > strong').textContent = effect.title
    preview.querySelector(':scope > p').textContent = effect.blurb
    for (const link of panel.querySelectorAll('[data-slug]')) link.toggleAttribute('data-shown', link.dataset.slug === effect.slug)
    const element = effect.category === 'forms' ? null : stage.firstElementChild
    const images = [...stage.querySelectorAll('img')].map(image => image.decode().catch(() => {}))
    Promise.all(images).then(() => { if (current === effect && element) stopDemo = play(element) })
  }
  function toggle(expanded) {
    clearTimeout(timer)
    if (expanded === !panel.hidden) return
    panel.hidden = !expanded
    button.setAttribute('aria-expanded', expanded)
    document.documentElement.classList.toggle('menu-open', expanded)
    if (expanded) show(effects.find(effect => effect.slug === open) ?? effects[0])
    else { stopDemo(); stage.replaceChildren(); current = undefined }
  }
  const later = (run, delay) => { clearTimeout(timer); timer = setTimeout(run, delay) }

  // A mouse opens the panel on hover, so its click must not close it again.
  button.addEventListener('click', event => toggle(event.detail && canHover.matches && wide.matches ? true : panel.hidden))
  const zone = [button, panel]
  for (const part of zone) {
    part.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse' && wide.matches && !event.demo) later(() => toggle(true), panel.hidden ? 90 : 0) })
    part.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse' && wide.matches && !event.demo) later(() => toggle(false), 260) })
  }
  // A short delay lets the pointer cross other names on its way to the preview.
  let intent
  panel.addEventListener('pointerover', event => {
    if (event.demo) return
    clearTimeout(intent)
    const link = event.target.closest('[data-slug]')
    if (link) intent = setTimeout(() => show(effects.find(effect => effect.slug === link.dataset.slug)), 110)
  })
  panel.addEventListener('focusin', event => {
    const link = event.target.closest('[data-slug]')
    if (link) show(effects.find(effect => effect.slug === link.dataset.slug))
  })
  header.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || panel.hidden) return
    toggle(false)
    button.focus()
  })
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !panel.contains(event.relatedTarget) && event.relatedTarget !== button) toggle(false)
  })
  document.addEventListener('pointerdown', event => { if (!panel.hidden && !header.contains(event.target)) toggle(false) })
  panel.addEventListener('click', event => { if (event.target.closest('a[href^="#"]')) toggle(false) })
}
