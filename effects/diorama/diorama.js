let nextId = 0
const steps = new Map([
  ['ArrowLeft', [-.25, 0]], ['ArrowRight', [.25, 0]],
  ['ArrowUp', [0, -.25]], ['ArrowDown', [0, .25]]
])
const clamp = value => Math.max(-1, Math.min(1, value))

export function createDiorama(host, scene) {
  const listeners = new AbortController()
  const on = (event, handle) => host.addEventListener(event, handle, {signal: listeners.signal})
  const root = scene.getRootNode()
  const photo = scene.querySelector('.photo')
  const filter = root.querySelector('filter')
  const direction = filter.querySelector('.direction')
  const shift = filter.querySelector('feDisplacementMap')
  const light = filter.querySelector('feOffset')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  filter.id = `rdev-relief-${++nextId}`
  let x = 0, y = 0, active = false, frame
  function setting(name, fallback, max) {
    const raw = host.getAttribute(name)
    const n = Number(raw)
    return raw?.trim() && Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : fallback
  }
  function render() {
    frame = undefined
    const tilt = setting('tilt', 14, 30)
    const depth = setting('depth', 24, 50)
    scene.style.setProperty('--rx', `${-y * tilt}deg`)
    scene.style.setProperty('--ry', `${x * tilt}deg`)
    if (!active || reduced.matches || !depth) {
      photo.style.removeProperty('filter')
      return
    }
    // A neutral channel (0.5) has no displacement. Luminance adds a signed
    // offset in the pointer direction, keeping middle tones near their origin.
    direction.setAttribute('values', `
      ${x} 0 0 0 ${.5 - x / 2}
      ${y} 0 0 0 ${.5 - y / 2}
      0 0 0 0 .5
      0 0 0 1 0`)
    shift.setAttribute('scale', depth * 1.5)
    light.setAttribute('dx', (x + .25) * depth / 8)
    light.setAttribute('dy', (y - .25) * depth / 8)
    photo.style.filter = `url(#${filter.id})`
  }
  function update() {
    if (frame === undefined) frame = requestAnimationFrame(render)
  }
  function aim(nextX, nextY) {
    active = true
    x = clamp(nextX)
    y = clamp(nextY)
    update()
  }
  function rest() {
    cancelAnimationFrame(frame)
    active = false
    x = y = 0
    render()
  }
  function follow({clientX, clientY}) {
    const {left, top, width, height} = host.getBoundingClientRect()
    if (width && height) aim((clientX-left)/width*2-1, (clientY-top)/height*2-1)
  }
  for (const event of ['pointerenter','pointerdown','pointermove']) on(event, follow)
  for (const event of ['pointerleave','pointercancel','blur']) on(event, rest)
  on('pointerup', ({pointerType}) => { if (pointerType !== 'mouse') rest() })
  on('focus', () => { if (host.matches(':focus-visible')) aim(.45, -.4) })
  on('keydown', event => {
    const step = steps.get(event.key)
    if (!step) return
    event.preventDefault()
    aim(x + step[0], y + step[1])
  })
  reduced.addEventListener('change', update, {signal: listeners.signal})
  return {update, destroy() {listeners.abort(); rest()}}
}
