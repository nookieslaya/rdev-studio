// A neutral map leaves the image in place. Radial offsets compress it around the contact.
let mapURL
function displacementMap() {
  if (mapURL) return mapURL
  const canvas = document.createElement('canvas')
  const size = canvas.width = canvas.height = 96
  const ctx = canvas.getContext('2d')
  const pixels = ctx.createImageData(size, size)
  for (let i = 0; i < size * size; i++) {
    const x = (i % size + .5) / size * 2 - 1
    const y = (Math.floor(i / size) + .5) / size * 2 - 1
    const weight = Math.max(0, 1 - x*x - y*y) ** 2
    pixels.data.set([128 + x*weight*240, 128 + y*weight*240, 128, 255], i*4)
  }
  ctx.putImageData(pixels, 0, 0)
  mapURL = canvas.toDataURL()
  return mapURL
}

export function connectPress(host, surface) {
  const events = new AbortController()
  const options = {signal:events.signal}
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const map = surface.querySelector('feImage')
  const distortion = surface.querySelector('feDisplacementMap')
  let strength = 0
  let frame = 0
  let held = null

  function paint(value) {
    strength = value
    distortion.setAttribute('scale', String(value * 55))
    surface.style.setProperty('--shade', Math.max(0, value) * .65)
    surface.toggleAttribute('data-deformed', !motion.matches && Math.abs(value) > .001)
  }
  function transition(pressing) {
    cancelAnimationFrame(frame)
    const start = strength
    const begin = performance.now()
    const duration = pressing ? 420 : 380
    function tick(now) {
      const t = motion.matches ? 1 : Math.min(1, (now - begin) / duration)
      const value = pressing ? start + (1-start)*(1-(1-t)**3) : start*(1-t)**2*Math.cos(t*Math.PI*1.5)
      paint(value)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    tick(begin)
  }
  function locate(x,y) {
    const raw = parseFloat(getComputedStyle(host).getPropertyValue('--press-radius'))
    const radius = Math.max(20, Math.min(220, Number.isFinite(raw) ? raw : 88))
    map.setAttribute('x', x-radius)
    map.setAttribute('y', y-radius)
    map.setAttribute('width', radius*2)
    map.setAttribute('height', radius*2)
    surface.style.setProperty('--x', x+'px')
    surface.style.setProperty('--y', y+'px')
    surface.style.setProperty('--radius', radius+'px')
  }
  function release() {
    if (held === null) return
    held = null
    transition(false)
  }
  host.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || held !== null) return
    const r = surface.getBoundingClientRect()
    locate(e.clientX-r.left,e.clientY-r.top)
    held = e.pointerId
    // Capturing on the pressed element keeps clicks on nested buttons and links working.
    e.target.setPointerCapture(e.pointerId)
    map.setAttribute('href', displacementMap())
    transition(true)
  }, options)
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    host.addEventListener(type, e => { if (held === e.pointerId) release() }, options)
  }
  host.addEventListener('dragstart', e => e.preventDefault(), options)
  host.addEventListener('keydown', e => {
    // Keys pressed in a nested field, button or link belong to that control.
    if (e.target !== host || e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault()
    if (held !== null) return
    held = e.key
    locate(surface.clientWidth/2,surface.clientHeight/2)
    map.setAttribute('href', displacementMap())
    transition(true)
  }, options)
  host.addEventListener('keyup', e => { if (e.key === held) release() }, options)
  host.addEventListener('blur', release, options)
  motion.addEventListener('change', () => transition(held !== null), options)
  return () => { events.abort(); cancelAnimationFrame(frame); paint(0) }
}
