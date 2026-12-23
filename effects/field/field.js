// Ties the label, the hint and the error to the fields for assistive technology. The look needs no script.
let count = 0
const controls = 'input, select, textarea'

export function connectField(host) {
  const events = new AbortController()
  const root = host.getRootNode()
  const marked = new Set()
  const name = (node, part) => node && (node.id ||= `rdev-field-${++count}-${part}`)

  function sync() {
    const label = host.querySelector(':scope > label'), hint = host.querySelector('[data-hint]'), error = host.querySelector('[data-error]')
    const fields = [...host.querySelectorAll(controls)]
    if (label && fields[0] && !label.htmlFor && !label.contains(fields[0])) label.htmlFor = name(fields[0], 'input')
    for (const field of fields) {
      // An error set by the page, for example from the server, stays until the page takes it away.
      const wrong = field.matches(':user-invalid')
      if (wrong && !field.hasAttribute('aria-invalid')) { marked.add(field); field.setAttribute('aria-invalid', 'true') }
      else if (!wrong && marked.delete(field)) field.removeAttribute('aria-invalid')
    }
    const texts = [name(hint, 'hint'), name(error, 'error')]
    const shown = error && fields.some(field => field.getAttribute('aria-invalid') === 'true') ? texts[1] : texts[0]
    for (const field of fields) {
      const now = field.getAttribute('aria-describedby') ?? ''
      const next = [...now.split(/\s+/).filter(id => id && !texts.includes(id)), shown].filter(Boolean).join(' ')
      if (next === now) continue
      if (next) field.setAttribute('aria-describedby', next)
      else field.removeAttribute('aria-describedby')
    }
  }
  // The browser marks a field as wrong just after these events.
  let timer
  const later = () => { clearTimeout(timer); timer = setTimeout(sync) }
  const options = {signal: events.signal, capture: true}
  for (const type of ['focusout', 'input', 'change', 'invalid']) host.addEventListener(type, later, options)
  root.addEventListener('reset', later, options)
  root.addEventListener('submit', later, options)
  const observer = new MutationObserver(sync)
  observer.observe(host, {childList: true, subtree: true, attributes: true, attributeFilter: ['aria-invalid', 'required', 'disabled']})
  sync()
  return () => {
    clearTimeout(timer)
    observer.disconnect()
    events.abort()
    for (const field of marked) field.removeAttribute('aria-invalid')
  }
}
