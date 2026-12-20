// One light for the whole fan: every rdev-holo inside tilts toward it and catches it at its own angle.
export function connectCardFan(host, fan, glow) {
  const events = new AbortController()
  const options = {signal:events.signal, passive:true}
  const touch = matchMedia('(hover: none)')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0
  let sweep = 0
  let last

  // Give each child its own place and count outward from the middle one.
  function arrange() {
    const cards = [...host.children]
    const half = (cards.length - 1) / 2
    fan.style.setProperty('--fan-half', half)
    while (fan.children.length > cards.length) fan.lastElementChild.remove()
    cards.forEach((card, index) => {
      if (!fan.children[index]) {
        const place = document.createElement('div')
        place.className = 'place'
        const slot = document.createElement('slot')
        slot.name = 'card-' + index
        place.append(slot)
        fan.append(place)
      }
      fan.children[index].style.setProperty('--index', index - half)
      card.slot = 'card-' + index
    })
  }

  function visible() {
    const area = host.getBoundingClientRect()
    return area.width > 0 && area.bottom > 0 && area.top < innerHeight
  }
  // Shine from a point in the window.
  function light(x, y) {
    last = [x, y]
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      if (!visible()) return
      const area = host.getBoundingClientRect()
      const cards = [...host.querySelectorAll('rdev-holo')].map(card => [card, card.getBoundingClientRect()])
      for (const [card, box] of cards) card.aim?.((x - box.left - box.width / 2) / (area.width * .42), (y - box.top - box.height / 2) / box.height)
      if (!reduced.matches) glow.style.setProperty('--light-x', Math.max(0, Math.min(1, (x - area.left) / area.width)).toFixed(3))
    })
  }
  function across(position) {
    const area = host.getBoundingClientRect()
    light(area.left + area.width * position, area.top)
  }
  // The visitor takes over the light, also before the first crossing has started.
  const stop = () => { appear.disconnect(); cancelAnimationFrame(sweep); sweep = 0 }
  const pageWide = () => host.getAttribute('track') === 'page'
  function follow(event) {
    if (!visible()) return
    stop()
    light(event.clientX, event.clientY)
  }

  host.addEventListener('pointermove', follow, options)
  // Cards move while the fan opens, so aim the light again once they are in place.
  fan.addEventListener('animationend', () => { if (last) light(...last) }, options)
  host.addEventListener('pointerleave', () => { if (!pageWide()) across(.5) }, options)
  document.addEventListener('pointermove', event => { if (pageWide()) follow(event) }, options)
  document.documentElement.addEventListener('pointerleave', () => { if (pageWide()) across(.5) }, options)
  host.addEventListener('focusin', event => {
    if (!event.target.matches(':focus-visible')) return
    const box = event.target.getBoundingClientRect()
    stop()
    light(box.left + box.width * .65, box.top)
  }, options)
  // Without a mouse, scrolling the page carries the light across the cards.
  addEventListener('scroll', () => {
    if (!touch.matches || reduced.matches) return
    if (!visible()) return
    const area = host.getBoundingClientRect()
    stop()
    across((innerHeight - area.top) / (innerHeight + area.height))
  }, options)

  let room
  let resizeFrame
  function measure() {
    const width = fan.clientWidth
    if (width === room) return
    room = width
    fan.style.setProperty('--fan-room', width + 'px')
  }
  measure()
  // Defer writes to avoid a ResizeObserver loop in WebKit.
  const resize = new ResizeObserver(() => {
    cancelAnimationFrame(resizeFrame)
    resizeFrame = requestAnimationFrame(measure)
  })
  resize.observe(host)
  arrange()
  const children = new MutationObserver(arrange)
  children.observe(host, {childList:true})
  // When the fan first appears, the light crosses it once and settles in the middle.
  const appear = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return
    appear.disconnect()
    if (reduced.matches) { across(.5); return }
    let start
    sweep = requestAnimationFrame(function step(now) {
      start ??= now
      const t = Math.min(1, (now - start) / 2600)
      sweep = t < 1 ? requestAnimationFrame(step) : 0
      across(.5 - Math.cos(t * Math.PI * 1.5) * .55)
    })
  }, {threshold:.2})
  appear.observe(host)
  return () => {
    events.abort()
    children.disconnect()
    resize.disconnect()
    stop()
    cancelAnimationFrame(resizeFrame)
    cancelAnimationFrame(frame)
  }
}
