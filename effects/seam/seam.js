const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

// Indent only a small section of the receiving edge. Keep the original corners.
function edgePath(width, height, axis, direction, position, depth) {
  const length = axis === 'x' ? width : height
  const span = axis === 'x' ? height : width
  const radius = Math.min(25, position, span - position)
  const point = (along, across) => {
    const v = direction > 0 ? along : length - along
    return axis === 'x' ? `${v} ${across}` : `${across} ${v}`
  }
  return `path("M ${point(0, 0)} L ${point(length, 0)} L ${point(length, position - radius)}
    C ${point(length, position - radius / 2)} ${point(length - depth, position - radius / 2)} ${point(length - depth, position)}
    S ${point(length, position + radius / 2)} ${point(length, position + radius)}
    L ${point(length, span)} L ${point(0, span)} Z")`.replaceAll('\n', ' ')
}

export function connectSeam(host) {
  const events = new AbortController()
  const options = {signal: events.signal}
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const svg = host.shadowRoot.querySelector('svg')
  const thread = svg.querySelector('path')
  const wave = svg.querySelector('.seam-wave')
  let previous
  let animations = []

  function clear() {
    for (const animation of animations) animation.cancel()
    animations = []
    thread.removeAttribute('d')
    wave.removeAttribute('d')
  }

  function stitch(from, to) {
    clear()
    if (motion.matches || !from.card.isConnected) return
    const a = from.card.getBoundingClientRect()
    const b = to.card.getBoundingClientRect()
    const horizontal = a.right <= b.left || b.right <= a.left
    if (!horizontal && a.bottom > b.top && b.bottom > a.top) return
    const axis = horizontal ? 'x' : 'y'
    const cross = horizontal ? 'y' : 'x'
    const start = horizontal ? 'left' : 'top'
    const end = horizontal ? 'right' : 'bottom'
    const side = horizontal ? 'top' : 'left'
    const limit = horizontal ? 'bottom' : 'right'
    const direction = Math.sign(b[start] - a[start])
    const exit = direction > 0 ? a[end] : a[start]
    const entry = direction > 0 ? b[start] : b[end]
    const delta = to[axis] - from[axis]
    const crossing = (edge, rect) => clamp(from[cross] + (to[cross] - from[cross]) *
      (delta ? clamp((edge - from[axis]) / delta, 0, 1) : .5), rect[side], rect[limit])
    const source = crossing(exit, a)
    const target = crossing(entry, b)
    const speed = Math.hypot(to.x - from.x, to.y - from.y) / Math.max(1, to.time - from.time)
    const slack = 1 / (1 + speed)
    const setting = getComputedStyle(host).getPropertyValue('--seam-strength').trim()
    const value = setting === '' ? 60 : Number(setting)
    const strength = clamp(Number.isFinite(value) ? value : 60, 0, 100) / 100
    const impact = strength * (1 - slack)
    const duration = 340 + 420 * slack + strength * 180
    const depth = Math.min(2 + 3 * slack + 8 * impact, (horizontal ? b.width : b.height) / 4)
    const bounds = svg.getBoundingClientRect()
    const point = (along, across) => horizontal
      ? `${along - bounds.left} ${across - bounds.top}` : `${across - bounds.left} ${along - bounds.top}`
    svg.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`)
    const bendEdge = getComputedStyle(to.card).clipPath === 'none' && !to.card.matches(':focus-visible')
    const middle = (exit + entry) / 2
    const tip = entry + direction
    thread.setAttribute('d', `M ${point(exit, source)} C ${point(middle, source + slack * (24 + 22 * strength))}
      ${point(middle, target + slack * (12 + 10 * strength))} ${point(tip, target)}`)

    const contact = .32
    const timing = {duration, easing:'ease-in-out'}
    const line = thread.animate([
      {strokeDasharray:'1 1', strokeDashoffset:1},
      {strokeDasharray:'1 1', strokeDashoffset:0, offset:contact},
      {strokeDasharray:'1 1', strokeDashoffset:0, offset:.54},
      {strokeDasharray:'1 1', strokeDashoffset:-1}
    ], timing)
    animations.push(line)
    line.onfinish = () => { if (animations.includes(line)) clear() }
    if (strength > 0) {
      // A single pressure wave travels into the receiving photo at contact.
      const reach = Math.min(12 + 28 * strength + 20 * impact, (horizontal ? b.width : b.height) * .4)
      const upper = Math.min(reach, target - b[side])
      const lower = Math.min(reach, b[limit] - target)
      wave.setAttribute('d', `M ${point(entry, target - upper)}
        Q ${point(entry + direction * reach, target - upper)} ${point(entry + direction * reach, target)}
        Q ${point(entry + direction * reach, target + lower)} ${point(entry, target + lower)}`)
      wave.style.transformOrigin = horizontal
        ? `${entry - bounds.left}px ${target - bounds.top}px` : `${target - bounds.left}px ${entry - bounds.top}px`
      animations.push(wave.animate([
        {transform:'scale(.03)', opacity:0},
        {transform:'scale(.03)', opacity:0, offset:contact},
        {transform:'scale(.3)', opacity:strength * .95, offset:.44},
        {transform:'scale(1)', opacity:0}
      ], timing))
    }
    if (bendEdge) {
      // Drive the indentation and the thread tip from the same contact points.
      const contactFrames = [[0, 0], [contact, 0], [.54, depth]]
      if (strength > 0) contactFrames.push([.72, 0], [.83, depth * .24 * strength])
      contactFrames.push([1, 0])
      const shape = amount => edgePath(b.width, b.height, axis, -direction, target - b[side], amount)
      thread.style.transformOrigin = horizontal
        ? `${exit - bounds.left}px ${source - bounds.top}px` : `${source - bounds.left}px ${exit - bounds.top}px`
      animations.push(to.card.animate(contactFrames.map(([offset, amount]) =>
        ({offset, clipPath:shape(amount)})), timing))
      animations.push(thread.animate(contactFrames.map(([offset, amount]) =>
        ({offset, transform:`scale${horizontal ? 'X' : 'Y'}(${1 + amount / Math.abs(tip - exit)})`})), timing))
    }
  }

  function sample(event) {
    const card = event.composedPath().find(node => node.parentElement === host)
    if (!card) return
    const rect = event.type === 'focusin' && card.getBoundingClientRect()
    const next = {card, x:rect ? rect.left + rect.width / 2 : event.clientX,
      y:rect ? rect.top + rect.height / 2 : event.clientY, time:event.timeStamp}
    if (previous && previous.card !== card) stitch(previous, next)
    previous = next
  }

  host.addEventListener('pointermove', event => { if (event.pointerType !== 'touch') sample(event) }, options)
  host.addEventListener('pointerdown', sample, options)
  host.addEventListener('pointerleave', event => { if (event.pointerType !== 'touch') previous = null }, options)
  host.addEventListener('pointercancel', () => { previous = null }, options)
  host.addEventListener('focusin', event => { if (event.target.matches(':focus-visible')) sample(event) }, options)
  host.addEventListener('focusout', event => { if (!host.contains(event.relatedTarget)) previous = null }, options)
  motion.addEventListener('change', clear, options)
  return () => { events.abort(); clear() }
}
