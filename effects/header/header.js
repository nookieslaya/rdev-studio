let count = 0

export function connectHeader(host) {
  const bar = host.querySelector(':scope > header'), nav = bar?.querySelector(':scope > nav')
  if (!nav) return
  const events = new AbortController(), {signal} = events
  const button = document.createElement('button')
  const named = !nav.id
  if (named) nav.id = `rdev-header-${++count}`
  button.type = 'button'
  button.dataset.menu = ''
  button.setAttribute('aria-controls', nav.id)
  const word = () => { button.replaceChildren(host.getAttribute('menu-label') || 'Menu', document.createElement('i')) }
  word()
  nav.before(button)

  function open(on) {
    host.toggleAttribute('data-open', on)
    button.setAttribute('aria-expanded', on)
  }
  open(false)
  let width
  function fit() {
    // Measured with the links in the row, so a longer translation moves the point by itself.
    host.removeAttribute('data-narrow')
    const narrow = bar.scrollWidth > bar.clientWidth + 1
    host.toggleAttribute('data-narrow', narrow)
    if (!narrow) open(false)
  }
  const size = new ResizeObserver(([{contentRect}]) => {
    if (contentRect.width === width) return
    width = contentRect.width
    fit()
  })
  size.observe(host)
  document.fonts?.ready.then(() => { if (!signal.aborted) fit() })
  const changes = new MutationObserver(records => {
    if (records.some(({type}) => type === 'attributes')) word()
    fit()
  })
  changes.observe(host, {attributeFilter:['menu-label', 'style']})
  changes.observe(nav, {childList:true, subtree:true, characterData:true})

  button.addEventListener('click', () => open(!host.hasAttribute('data-open')), {signal})
  nav.addEventListener('click', event => { if (event.target.closest('a')) open(false) }, {signal})
  // On the document, because Safari does not focus a clicked button.
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !host.hasAttribute('data-open')) return
    open(false)
    button.focus()
  }, {signal})
  host.addEventListener('focusout', event => { if (event.relatedTarget && !host.contains(event.relatedTarget)) open(false) }, {signal})
  document.addEventListener('pointerdown', event => { if (!host.contains(event.target)) open(false) }, {signal})
  return () => {
    events.abort()
    size.disconnect()
    changes.disconnect()
    button.remove()
    host.removeAttribute('data-open')
    host.removeAttribute('data-narrow')
    if (named) nav.removeAttribute('id')
  }
}
