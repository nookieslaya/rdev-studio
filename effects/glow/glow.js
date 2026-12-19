// A shared light follows the pointer and lights the edges of the cards near it.
export function connectGlow(host, light) {
  const events = new AbortController()
  const options = {signal:events.signal, passive:true}
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const reach = light.querySelector('.reach')
  const rings = new Map()
  let goal
  let place
  let wanted = false
  let level = 0
  let frame = 0

  function collect() {
    for (const [card, ring] of rings) if (card.parentElement !== host) { ring.element.remove(); rings.delete(card); sizes.unobserve(card) }
    for (const card of host.children) {
      if (rings.has(card)) continue
      const element = document.createElement('div')
      element.className = 'ring'
      light.append(element)
      rings.set(card, {element})
      sizes.observe(card)
    }
    wake()
  }

  function draw() {
    frame = 0
    if (!goal) return
    const area = light.getBoundingClientRect()
    const size = reach.getBoundingClientRect().width
    const aside = Math.hypot(Math.max(area.left - goal.x, 0, goal.x - area.right), Math.max(area.top - goal.y, 0, goal.y - area.bottom))
    const target = wanted && aside < size ? 1 : 0
    if (!level && !target) return
    const step = reduced.matches ? 1 : .18
    // A new light appears in place, then it trails the pointer a little.
    if (!level) place = {...goal}
    place.x += (goal.x - place.x) * step
    place.y += (goal.y - place.y) * step
    level += (target - level) * (reduced.matches ? 1 : .14)
    if (Math.abs(target - level) < .005) level = target
    let moving = level !== target || Math.hypot(goal.x - place.x, goal.y - place.y) > .3

    const cards = [...rings].map(([card, ring]) => {
      const style = getComputedStyle(card)
      return {ring, box:card.getBoundingClientRect(), radius:style.borderRadius, color:style.getPropertyValue('--glow-color').trim()}
    })
    for (const {ring, box, radius, color} of cards) {
      const x = box.left - area.left
      const y = box.top - area.top
      const shape = [x, y, box.width, box.height, radius, color].join()
      const {style} = ring.element
      if (shape !== ring.shape) {
        // Follow cards that move on their own, for example in a hover transition.
        if (ring.shape) moving = true
        ring.shape = shape
        style.transform = `translate(${x}px, ${y}px)`
        style.width = box.width + 'px'
        style.height = box.height + 'px'
        style.borderRadius = radius
        color ? style.setProperty('--card-color', color) : style.removeProperty('--card-color')
      }
      style.setProperty('--x', place.x - box.left + 'px')
      style.setProperty('--y', place.y - box.top + 'px')
    }
    light.style.opacity = level
    if (moving) wake()
  }
  function wake() { if (goal && !frame) frame = requestAnimationFrame(draw) }
  function shine(x, y) { goal = {x, y}; wanted = true; wake() }
  function fade() { wanted = false; wake() }

  // Listening on the page lets the edges light up before the pointer reaches the group.
  document.addEventListener('pointermove', event => shine(event.clientX, event.clientY), options)
  host.addEventListener('pointerdown', event => shine(event.clientX, event.clientY), options)
  host.addEventListener('pointerleave', fade, options)
  document.documentElement.addEventListener('pointerleave', fade, options)
  for (const type of ['pointerup', 'pointercancel']) document.addEventListener(type, event => { if (event.pointerType !== 'mouse') fade() }, options)
  host.addEventListener('focusin', event => {
    if (!event.target.matches(':focus-visible')) return
    const card = [...rings.keys()].find(card => card.contains(event.target))
    const box = card?.getBoundingClientRect()
    if (box) shine(box.left + box.width / 2, box.top)
  }, options)
  host.addEventListener('focusout', fade, options)
  addEventListener('scroll', wake, {...options, capture:true})

  const sizes = new ResizeObserver(wake)
  sizes.observe(host)
  const children = new MutationObserver(collect)
  children.observe(host, {childList:true})
  collect()
  return () => {
    events.abort()
    sizes.disconnect()
    children.disconnect()
    cancelAnimationFrame(frame)
    for (const {element} of rings.values()) element.remove()
    light.style.opacity = 0
  }
}
