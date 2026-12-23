import {effectUrl, galleryUrl, readRoute} from './routes.js'
import {effects, categories} from './catalog.js'
import {mountEffect} from './mount.js'
import {play} from './play.js'

export function connectMenu(loadPreview) {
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

  const groups = panel.querySelector('.menu-groups')
  const tabs = groups.querySelector('.menu-tabs')
  const open = readRoute(location.href).slug
  const initial = effects.find(effect => effect.slug === open)?.category ?? Object.keys(categories)[0]
  let selected = initial
  let intent
  const entries = Object.entries(categories).map(([id, name]) => {
    const items = effects.filter(effect => effect.category === id)
    tabs.insertAdjacentHTML('beforeend', `<button type="button" id="tab-${id}" aria-controls="list-${id}" data-group="${id}">${name}<small>${items.length}</small></button>`)
    groups.insertAdjacentHTML('beforeend', `<section id="list-${id}" aria-labelledby="tab-${id}">
      <h2>${name}<a href="${galleryUrl({category:id})}">View all</a></h2>
      <ul>${items.map(effect => `<li><a href="${effectUrl(effect.slug)}" data-slug="${effect.slug}">${effect.title}</a></li>`).join('')}</ul></section>`)
    return {id, tab: tabs.lastElementChild, list: groups.lastElementChild, first: items[0]}
  })
  panel.querySelector(`[data-slug="${open}"]`)?.setAttribute('aria-current', 'page')

  function choose(id) {
    clearTimeout(intent)
    selected = id
    for (const {id: key, tab, list, first} of entries) {
      const active = key === id
      tab.tabIndex = !wide.matches || active ? 0 : -1
      tab.setAttribute(wide.matches ? 'aria-selected' : 'aria-expanded', active)
      const newlyShown = active && list.hidden
      list.hidden = !active
      if (newlyShown) list.scrollTop = 0
      if (active && first && !panel.hidden) show(first)
    }
  }

  function layout() {
    const focus = document.activeElement
    const desktop = wide.matches
    clearTimeout(timer)
    if (desktop) {
      tabs.setAttribute('role', 'tablist')
      tabs.setAttribute('aria-label', 'Categories')
      tabs.setAttribute('aria-orientation', 'vertical')
    } else {
      for (const attr of ['role', 'aria-label', 'aria-orientation']) tabs.removeAttribute(attr)
      clearPreview()
    }
    for (const {tab, list} of entries) {
      if (desktop) {
        tab.setAttribute('role', 'tab')
        tab.removeAttribute('aria-expanded')
        list.setAttribute('role', 'tabpanel')
        groups.append(list)
      } else {
        tab.removeAttribute('role')
        tab.removeAttribute('aria-selected')
        list.removeAttribute('role')
        tab.after(list)
      }
    }
    choose(selected ?? initial)
    if (groups.contains(focus)) focus.focus()
  }
  layout()
  wide.addEventListener('change', layout)

  tabs.addEventListener('keydown', event => {
    if (!wide.matches) return
    const index = entries.findIndex(entry => entry.tab === event.target)
    const n = entries.length
    const next = {ArrowDown:(index + 1) % n, ArrowUp:(index + n - 1) % n, Home:0, End:n - 1}[event.key]
    if (next === undefined) return
    event.preventDefault()
    entries[next].tab.focus()
  })
  tabs.addEventListener('click', event => {
    const tab = event.target.closest('button[data-group]')
    if (!tab) return
    choose(!wide.matches && selected === tab.dataset.group ? null : tab.dataset.group)
    if (!wide.matches) panel.scrollTop += tab.getBoundingClientRect().top - panel.getBoundingClientRect().top - 12
  })

  function clearPreview() {
    clearTimeout(intent)
    stopDemo()
    stage.replaceChildren()
    current = undefined
  }

  function show(effect) {
    if (effect === current || !wide.matches) return
    current = effect
    stopDemo()
    const ready = loadPreview?.()
    mountEffect(stage, effect)
    preview.querySelector(':scope > strong').textContent = effect.title
    preview.querySelector(':scope > p').textContent = effect.blurb
    for (const link of panel.querySelectorAll('[data-slug]')) link.toggleAttribute('data-shown', link.dataset.slug === effect.slug)
    const element = effect.category === 'forms' ? null : stage.firstElementChild
    const images = [...stage.querySelectorAll('img')].map(image => image.decode().catch(() => {}))
    Promise.all([ready, ...images]).then(() => { if (current === effect && element) stopDemo = play(element) })
  }
  function toggle(expanded) {
    clearTimeout(timer)
    if (expanded === !panel.hidden) return
    panel.hidden = !expanded
    button.setAttribute('aria-expanded', expanded)
    document.documentElement.classList.toggle('menu-open', expanded)
    if (expanded) {
      panel.scrollTop = tabs.scrollTop = 0
      choose(initial)
      const {tab, list} = entries.find(entry => entry.id === initial)
      list.scrollTop = 0
      tab.scrollIntoView({block:'nearest'})
    } else clearPreview()
  }
  const later = (run, delay) => { clearTimeout(timer); timer = setTimeout(run, delay) }

  // A mouse opens the panel on hover, so its click must not close it again.
  button.addEventListener('click', event => toggle(event.detail && canHover.matches && wide.matches ? true : panel.hidden))
  const zone = [button, panel]
  for (const part of zone) {
    part.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse' && wide.matches && !event.demo) later(() => toggle(true), panel.hidden ? 90 : 0) })
    part.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse' && wide.matches && !event.demo) later(() => toggle(false), 260) })
  }
  // Keep the category while the pointer travels right toward its links.
  let lastX, lastY
  groups.addEventListener('pointermove', event => {
    if (!wide.matches || event.pointerType !== 'mouse' || event.demo) return
    // Safari also reports a move when the list scrolls under a resting pointer.
    if (event.clientX === lastX && event.clientY === lastY) return
    const towardLinks = event.clientX > lastX
    lastX = event.clientX
    lastY = event.clientY
    const tab = event.target.closest('[data-group]')
    if (!tab) return
    clearTimeout(intent)
    if (tab.dataset.group !== selected || current !== entries.find(entry => entry.id === selected)?.first) {
      intent = setTimeout(() => choose(tab.dataset.group), towardLinks ? 300 : 110)
    }
  })
  groups.addEventListener('pointerleave', () => clearTimeout(intent))
  function previewLink(target) {
    const link = target.closest('[data-slug]')
    if (link) show(effects.find(effect => effect.slug === link.dataset.slug))
  }
  groups.addEventListener('pointerover', event => {
    if (event.demo || !wide.matches) return
    clearTimeout(intent)
    if (event.target.closest('[data-slug]')) intent = setTimeout(() => previewLink(event.target), 110)
  })
  groups.addEventListener('focusin', event => {
    clearTimeout(intent)
    if (wide.matches && event.target.matches('[data-group]')) choose(event.target.dataset.group)
    else previewLink(event.target)
  })
  header.addEventListener('keydown', event => {
    if (event.target === button && event.key === 'Tab' && !event.shiftKey && !panel.hidden) {
      event.preventDefault()
      const entry = entries.find(entry => entry.id === selected) ?? entries[0]
      entry.tab.focus()
    }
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
