let nextId = 0

export function connectFieldNote(host) {
  const events = new AbortController()
  const options = {signal: events.signal}
  const root = host.getRootNode()
  const note = host.ownerDocument.createElement('span')
  do { note.id = `rdev-field-note-${++nextId}` } while (root.getElementById(note.id))
  note.className = 'rdev-field-note-message'
  note.setAttribute('aria-live', 'polite')
  note.setAttribute('aria-atomic', 'true')
  host.append(note)

  let activeField
  let previousInvalid

  function clear() {
    if (!activeField) return
    const ids = (activeField.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(id => id && id !== note.id)
    if (ids.length) activeField.setAttribute('aria-describedby', ids.join(' '))
    else activeField.removeAttribute('aria-describedby')
    if (previousInvalid === null) activeField.removeAttribute('aria-invalid')
    else activeField.setAttribute('aria-invalid', previousInvalid)
    activeField = null
    note.textContent = ''
  }

  function render(field) {
    if (!field?.willValidate || field.validity.valid) {
      clear()
      return
    }
    if (activeField !== field) {
      clear()
      activeField = field
      previousInvalid = field.getAttribute('aria-invalid')
      field.setAttribute('aria-invalid', 'true')
      field.setAttribute('aria-describedby', [field.getAttribute('aria-describedby'), note.id].filter(Boolean).join(' '))
    }
    const message = field.validity.customError ? field.validationMessage : host.getAttribute('message') || field.validationMessage
    if (note.textContent !== message) note.textContent = message
  }

  function handle(event) {
    const field = event.target
    if (!field.matches('input, select, textarea') || field.closest('rdev-field-note') !== host) return
    if (event.type === 'invalid' || event.type === 'focusout' || activeField === field) render(field)
  }
  for (const type of ['focusout', 'input', 'change', 'invalid']) {
    host.addEventListener(type, handle, {...options, capture: type === 'invalid'})
  }
  root.addEventListener('reset', event => {
    if (activeField?.form === event.target) queueMicrotask(() => { if (!event.defaultPrevented) clear() })
  }, {...options, capture: true})

  const observer = new MutationObserver(() => { if (activeField) render(host.contains(activeField) ? activeField : null) })
  observer.observe(host, {childList: true, subtree: true, attributes: true, attributeFilter: ['required', 'disabled', 'readonly', 'pattern', 'min', 'max', 'step', 'type', 'value', 'selected', 'message']})
  return () => {
    observer.disconnect()
    events.abort()
    clear()
    note.remove()
  }
}
