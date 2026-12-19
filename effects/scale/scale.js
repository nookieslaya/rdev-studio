export function connectScale(host) {
  const events = new AbortController()
  const options = {signal: events.signal}
  const slider = () => host.querySelector(':scope > input[type="range"]')

  function sync() {
    const field = slider()
    const min = Number(field?.min || 0)
    const max = Number(field?.max || 100)
    const fraction = field && max > min ? (field.valueAsNumber - min) / (max - min) : 0
    host.style.setProperty('--scale-progress', `${Math.max(0, Math.min(1, fraction)) * 100}%`)
  }

  host.addEventListener('input', sync, options)
  host.addEventListener('change', sync, options)
  host.getRootNode().addEventListener('reset', event => {
    if (event.target === slider()?.form) queueMicrotask(sync)
  }, {...options, capture: true})

  const observer = new MutationObserver(sync)
  observer.observe(host, {childList: true, subtree: true, attributes: true, attributeFilter: ['min', 'max', 'step', 'value', 'type']})
  sync()
  return () => {
    events.abort()
    observer.disconnect()
    host.style.removeProperty('--scale-progress')
  }
}
