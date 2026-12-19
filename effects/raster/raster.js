import {photoRect} from '../photo-rect.js'

export function createRaster(host, canvas) {
  const ctx = canvas.getContext('2d')
  const mosaic = document.createElement('canvas')
  const sampler = mosaic.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const listeners = new AbortController()
  const options = {signal: listeners.signal}
  const lifetime = 480
  let trail = [], point, frame, cachedImage, cachedSource, cachedCrop
  function number(name, fallback, min, max) {
    const raw = host.getAttribute(name)
    const value = Number(raw)
    return raw?.trim() && Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback
  }

  function update() {
    if (frame === undefined) frame = requestAnimationFrame(draw)
  }
  function draw(time) {
    frame = undefined
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    trail = reduced.matches ? [] : trail.filter(sample => time - sample.time < lifetime)
    if (!point && !trail.length) return
    const img = host.querySelector('img')
    const rect = canvas.getBoundingClientRect()
    if (!img?.complete || !img.naturalWidth || !rect.width || !rect.height) return
    const cell = number('cell', 12, 4, 48)
    const cols = Math.min(512, Math.ceil(rect.width / cell))
    const rows = Math.min(512, Math.ceil(rect.height / cell))
    const photo = photoRect(img)
    const crop = Object.values(photo).join()
    if (cols !== canvas.width || rows !== canvas.height || img !== cachedImage || img.currentSrc !== cachedSource || crop !== cachedCrop) {
      canvas.width = mosaic.width = cols
      canvas.height = mosaic.height = rows
      sampler.drawImage(img, photo.x * cols, photo.y * rows, photo.width * cols, photo.height * rows)
      cachedImage = img
      cachedSource = img.currentSrc
      cachedCrop = crop
    }
    const radius = number('radius', 68, 12, 240)
    ctx.save()
    ctx.scale(cols / rect.width, rows / rect.height)
    function stamp({x, y}, weight) {
      const size = radius * (.35 + .65 * weight)
      const cx = x * rect.width, cy = y * rect.height
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, size)
      gradient.addColorStop(.52, `rgba(0,0,0,${weight})`)
      gradient.addColorStop(1, 'transparent')
      ctx.fillStyle = gradient
      ctx.fillRect(cx-size, cy-size, size*2, size*2)
    }
    for (const sample of trail) stamp(sample, Math.min(1, 1 - (time - sample.time) / lifetime))
    if (point) stamp(point, 1)
    ctx.restore()
    ctx.globalCompositeOperation = 'source-in'
    ctx.drawImage(mosaic, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
    if (trail.length) update()
  }
  function remember() {
    if (!point || reduced.matches) return
    trail.push({...point, time:performance.now()})
    if (trail.length > 18) trail.shift()
  }
  function move(x, y) {
    remember()
    point = {x:Math.min(1, Math.max(0,x)), y:Math.min(1, Math.max(0,y))}
    update()
  }
  function follow({clientX, clientY}) {
    const {left, top, width, height} = canvas.getBoundingClientRect()
    if (width && height) move((clientX-left)/width, (clientY-top)/height)
  }
  function leave() { remember(); point = undefined; update() }
  for (const name of ['pointerenter','pointerdown','pointermove']) host.addEventListener(name, follow, options)
  for (const name of ['pointerleave','pointercancel','blur']) host.addEventListener(name, leave, options)
  host.addEventListener('pointerup', ({pointerType}) => { if (pointerType !== 'mouse') leave() }, options)
  host.addEventListener('focus', () => { if (host.matches(':focus-visible')) move(.5,.5) }, options)
  const steps = {ArrowLeft:[-.1,0], ArrowRight:[.1,0], ArrowUp:[0,-.1], ArrowDown:[0,.1]}
  host.addEventListener('keydown', event => {
    if (!Object.hasOwn(steps,event.key)) return
    event.preventDefault()
    const [dx,dy] = steps[event.key]
    move((point?.x ?? .5)+dx, (point?.y ?? .5)+dy)
  }, options)
  host.addEventListener('load', () => {cachedImage = undefined; update()}, {...options,capture:true})
  host.addEventListener('error', update, {...options,capture:true})
  canvas.parentElement.querySelector('slot').addEventListener('slotchange', update, options)
  reduced.addEventListener('change', update, options)
  const observer = new ResizeObserver(update)
  observer.observe(host)
  return {update, destroy() { listeners.abort(); observer.disconnect(); cancelAnimationFrame(frame); ctx.clearRect(0,0,canvas.width,canvas.height) }}
}
