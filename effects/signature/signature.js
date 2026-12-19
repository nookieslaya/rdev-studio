export function connectSignature(host) {
  const events = new AbortController()
  const fieldSelector = 'input, textarea'
  function origin(event) {
    const field = event.target
    if (!field.matches(fieldSelector) || field.disabled) return
    const {left, width} = host.getBoundingClientRect()
    if (width) host.style.setProperty('--signature-origin', `${Math.min(100, Math.max(0, (event.clientX - left) * 100 / width))}%`)
  }
  host.addEventListener('pointerdown', origin, {signal:events.signal})
  host.addEventListener('focusin', ({target}) => {
    // Text inputs also match :focus-visible on pointer focus. Use pointer state here.
    if (!target.matches(':active') && !host.matches(':active')) host.style.removeProperty('--signature-origin')
  }, {signal:events.signal})
  return () => { events.abort(); host.style.removeProperty('--signature-origin') }
}
