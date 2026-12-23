// Shared by Combobox, Calendar, Command, Passcode, Stepper and Tags. Each one wraps a native field.
import {connectInterface} from './interface.js'

const ease = 'cubic-bezier(.2,.9,.25,1)'
const paths = {
  search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16 16l4.5 4.5', chevron:'m6 9 6 6 6-6', left:'m15 6-6 6 6 6', right:'m9 6 6 6-6 6',
  close:'M6 6l12 12M18 6 6 18', check:'m5 12.5 4.5 4.5L19 7.5', plus:'M12 5v14M5 12h14', minus:'M5 12h14'
}

export function make(tag, props = {}, ...children) {
  const node = document.createElement(tag)
  for (const [key, value] of Object.entries(props))
    if (value !== false && value != null) node.setAttribute(key, value === true ? '' : value)
  node.append(...children.filter(child => child != null))
  return node
}
export function icon(name) {
  const span = make('span', {class:'rd-icon', 'aria-hidden':'true'})
  span.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
  return span
}

// Search ignores case and accents. Every letter keeps its place, so a match can be underlined.
const bare = {ø:'o', ł:'l', đ:'d', ı:'i'}
export const plain = text => text.normalize('NFC').toLowerCase().replace(/[^\0-\x7f]/g, letter => bare[letter] ?? (letter.normalize('NFD').replace(/\p{M}/gu, '') || letter))
export function underline(nodes, query) {
  if (!globalThis.Highlight || !CSS.highlights) return
  const ranges = []
  if (query) for (const node of nodes) {
    const at = plain(node?.data ?? '').indexOf(query)
    if (at < 0 || at + query.length > node.length) continue
    const range = new Range()
    range.setStart(node, at)
    range.setEnd(node, at + query.length)
    ranges.push(range)
  }
  CSS.highlights.set('rdev-match', new Highlight(...ranges))
}

// React replaces the setter of its inputs and would miss a plain assignment.
export function assign(field, value) {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value').set.call(field, value)
}
export function send(field, ...events) {
  for (const event of events.length ? events : ['input', 'change']) field.dispatchEvent(new Event(event, {bubbles:true}))
}
export const nameOf = field => field.getAttribute('aria-label') || field.labels?.[0]?.textContent.trim() || field.name

// One marker glides between the rows of a list.
export function glide(marker, row) {
  marker.hidden = !row
  if (!row) return
  const first = !marker.style.height
  if (first) marker.style.transition = 'none'
  marker.style.translate = `0 ${row.offsetTop}px`
  marker.style.height = row.offsetHeight + 'px'
  if (first) { marker.offsetHeight; marker.style.transition = '' }
}

export function connectPart(host, native, attributes, setup) {
  const start = () => connectInterface(host, (_, on, reduced, number, set, id) => {
    const added = [], observers = []
    const still = () => reduced.matches
    const animate = (node, frames, duration, options) => still() ? null : node.animate(frames, {duration, easing:ease, ...options})
    on(reduced, 'change', () => { if (still()) for (const animation of host.getAnimations({subtree:true})) animation.cancel() })
    const kit = {
      host, field:host.querySelector(native), on, set, id, still, animate,
      // Every word can be replaced by an attribute, for example in another language.
      word:(name, fallback, values = {}) => (host.getAttribute(name) ?? fallback).replace(/{(\w+)}/g, (match, key) => values[key] ?? match),
      put(place, ...nodes) { place.append(...nodes); added.push(...nodes) },
      keep(observer) { observers.push(observer); return observer },
      // Repaint after a change from outside, a form reset or a new attribute of the field.
      watch(field, paint) {
        for (const event of ['input', 'change']) on(field, event, paint)
        if (field.form) on(field.form, 'reset', () => setTimeout(() => host.isConnected && paint()))
        const observer = new MutationObserver(paint)
        observer.observe(field, {attributeFilter:['disabled', 'readonly', 'min', 'max', 'step']})
        observers.push(observer)
      },
      // The native field is hidden, so its label and its error lead to the visible one.
      replace(field, target, status) {
        set(field, {hidden:''})
        for (const label of field.labels ?? []) on(label, 'click', event => {
          if (host.contains(event.target)) return
          event.preventDefault()
          target.focus()
        })
        on(field, 'invalid', event => {
          event.preventDefault()
          status.textContent = field.validationMessage
          target.focus()
        })
      },
      // Nodes travel from their old place to the new one.
      flip(find, change) {
        const old = new Map(find().map(node => [node, node.getBoundingClientRect()]))
        change()
        for (const node of find()) {
          const from = old.get(node), to = node.getBoundingClientRect()
          if (from && (from.x !== to.x || from.y !== to.y)) animate(node, [{translate:`${from.x - to.x}px ${from.y - to.y}px`}, {translate:'0 0'}], 320)
        }
      }
    }
    const dispose = setup(kit)
    return () => {
      dispose?.()
      for (const observer of observers) observer.disconnect()
      for (const node of added) node.remove()
    }
  })
  let dispose
  const observer = new MutationObserver(() => {
    if (!host.querySelector(native)) return
    if (dispose) dispose()
    else {
      observer.disconnect()
      observer.observe(host, {attributeFilter:attributes})
    }
    dispose = start()
  })
  if (host.querySelector(native)) {
    dispose = start()
    observer.observe(host, {attributeFilter:attributes})
  } else observer.observe(host, {childList:true, subtree:true})
  return () => { observer.disconnect(); dispose?.() }
}
