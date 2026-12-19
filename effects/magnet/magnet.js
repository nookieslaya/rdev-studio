export function connectMagnet(host) {
  const selected = () => host.querySelector(':scope > label:has(> input[type="radio"]:checked)')
  let previous = selected()
  function align() {
    const current = selected()
    if (!current || current === previous) return
    const to = current.getBoundingClientRect()
    const from = host.contains(previous) ? previous.getBoundingClientRect() : to
    previous = current
    if (!to.width || !to.height) return
    current.style.setProperty('--magnet-x', `${from.left - to.left}px`)
    current.style.setProperty('--magnet-y', `${from.top - to.top}px`)
    current.style.setProperty('--magnet-w', from.width / to.width)
    current.style.setProperty('--magnet-h', from.height / to.height)
  }
  const events = new AbortController()
  host.addEventListener('input', align, {signal:events.signal})
  host.addEventListener('animationstart', event => {
    if (event.animationName === 'rdev-magnet-slide') align()
  }, {signal:events.signal})
  return () => events.abort()
}
