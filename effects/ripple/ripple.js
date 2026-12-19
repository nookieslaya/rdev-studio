let mapUrl
let nextId = 0

// Red and green encode signed horizontal and vertical offsets around neutral gray.
function displacementMap() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')
  const pixels = ctx.createImageData(128, 128)
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const dx = (x - 63.5) / 64
      const dy = (y - 63.5) / 64
      const r = Math.hypot(dx, dy)
      const wave = Math.sin(r * 5 * Math.PI) * Math.max(0, 1 - r * r) / r
      const i = (y * 128 + x) * 4
      pixels.data[i] = 128 + 126 * dx * wave
      pixels.data[i + 1] = 128 + 126 * dy * wave
      pixels.data[i + 3] = 255
    }
  }
  ctx.putImageData(pixels, 0, 0)
  return canvas.toDataURL()
}

export function createRipple(host, root) {
  const content = root.querySelector('.content')
  const filter = root.querySelector('filter')
  const waves = [...filter.querySelectorAll('feImage')]
  const mix = filter.querySelector('feComposite')
  const displacement = filter.querySelector('feDisplacementMap')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const listeners = new AbortController()
  const options = {signal: listeners.signal}
  filter.id = `rdev-ripple-${++nextId}`
  mapUrl ??= displacementMap()
  for (const wave of waves) wave.setAttribute('href', mapUrl)
  let point, start, frame
  let focused = false
  const number = (name, fallback, max) => {
    const raw = host.getAttribute(name)
    const value = Number(raw)
    return raw?.trim() && Number.isFinite(value) ? Math.min(max, Math.max(0, value)) : fallback
  }
  function paint(time) {
    frame = undefined
    const center = point ?? {x:content.clientWidth / 2, y:content.clientHeight / 2}
    const phase = reduced.matches ? .5 : (Math.max(0, time - start) / 1400 + .5) % 1
    const maxRadius = number('radius', 120, 400)
    // Crossfade two expanding wavefronts. Each restarts only at zero weight.
    const weight = Math.sin(Math.PI * phase) ** 2
    waves.forEach((wave, index) => {
      const progress = (phase + index * .5) % 1
      const radius = maxRadius * (.18 + .82 * progress)
      wave.setAttribute('x', center.x - radius)
      wave.setAttribute('y', center.y - radius)
      wave.setAttribute('width', radius * 2)
      wave.setAttribute('height', radius * 2)
    })
    mix.setAttribute('k2', weight)
    mix.setAttribute('k3', 1 - weight)
    displacement.setAttribute('scale', number('strength', 16, 60) * (reduced.matches ? .8 : 2))
    if (!reduced.matches) frame = requestAnimationFrame(paint)
  }
  function update() {
    if (!point && !focused) {
      cancelAnimationFrame(frame)
      frame = start = undefined
      content.style.removeProperty('filter')
      content.style.removeProperty('transform')
      return
    }
    if (frame !== undefined && !reduced.matches) return
    cancelAnimationFrame(frame)
    const now = performance.now()
    start ??= now
    content.style.filter = `url(#${filter.id})`
    // Safari drops a filter with feImage unless the element has a transform of its own.
    content.style.transform = 'translate(0)'
    paint(now)
  }
  function follow({clientX, clientY}) {
    const {left, top} = content.getBoundingClientRect()
    point = {x:clientX-left, y:clientY-top}
    update()
  }
  const leave = () => { point = undefined; update() }
  const on = (event, handler) => host.addEventListener(event, handler, options)
  for (const event of ['pointerenter', 'pointermove', 'pointerdown']) on(event, follow)
  for (const event of ['pointerleave', 'pointercancel']) on(event, leave)
  on('pointerup', ({pointerType}) => { if (pointerType !== 'mouse') leave() })
  on('focus', () => { focused = host.matches(':focus-visible'); update() })
  on('blur', () => { focused = false; update() })
  reduced.addEventListener('change', update, options)
  return {update, destroy() { listeners.abort(); focused = false; leave() }}
}
