export function connectLenticular(host, print, slider) {
  const events = new AbortController()
  const options = {signal: events.signal}

  function render() {
    const value = slider.valueAsNumber / 100
    const blend = Math.max(0, Math.min(1, (value - .18) / .64))
    const glint = Math.sin(blend * Math.PI)
    print.style.setProperty('--blend', blend)
    print.style.setProperty('--visible', `calc(var(--pitch) * ${blend})`)
    print.style.setProperty('--tilt', `${Math.sin(value * Math.PI * 2) * 4}deg`)
    print.style.setProperty('--glint', glint * .65)
    print.style.setProperty('--light', `${100 - value * 100}%`)
    print.toggleAttribute('data-first', blend === 0)
    print.toggleAttribute('data-last', blend === 1)
    slider.setAttribute('aria-valuetext', `Second image: ${Math.round(blend * 100)}%`)
  }

  function hover(event) {
    if (event.pointerType === 'touch' || event.buttons) return
    const rect = slider.getBoundingClientRect()
    const vertical = slider.getAttribute('aria-orientation') === 'vertical'
    const length = vertical ? rect.height : rect.width
    if (!length) return
    const offset = vertical ? event.clientY - rect.top : event.clientX - rect.left
    slider.value = String(Math.round(offset / length * 100))
    render()
  }
  slider.addEventListener('pointermove', hover, options)
  slider.addEventListener('pointerenter', event => {
    if (!event.isPrimary) return
    if (host.getAttribute('orientation') === 'auto') {
      const rect = slider.getBoundingClientRect()
      const sideDistance = Math.min(event.clientX - rect.left, rect.right - event.clientX)
      const endDistance = Math.min(event.clientY - rect.top, rect.bottom - event.clientY)
      slider.setAttribute('aria-orientation', endDistance < sideDistance ? 'vertical' : 'horizontal')
    }
    hover(event)
  }, options)
  slider.addEventListener('input', render, options)
  render()
  return () => events.abort()
}
