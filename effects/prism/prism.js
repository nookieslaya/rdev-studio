import {photoRect} from '../photo-rect.js'

const facetColors = ['#e9a4fe', '#a99bff', '#70b4ff', '#a7ffff', '#ceffc8', '#ffedaf', '#ffadad']
const arrowSteps = new Map([
  ['ArrowLeft', [-.08, 0]], ['ArrowRight', [.08, 0]],
  ['ArrowUp', [0, -.08]], ['ArrowDown', [0, .08]]
])

// Each glass facet samples a different offset across the band of the original photograph.
export function createPrism(host, canvas) {
  const context = canvas.getContext('2d')
  const listeners = new AbortController()
  const options = {signal: listeners.signal}
  let position = {x: .5, y: .5}
  let interacting = false
  let frame = 0
  let travel = null
  let exitEdge = null
  let pointerInside = false
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

  const clamp = value => Math.min(1, Math.max(0, value))

  function setting(name, fallback, maximum) {
    const raw = host.getAttribute(name)
    const value = Number(raw)
    return raw?.trim() && Number.isFinite(value) ? Math.min(maximum, Math.max(0, value)) : fallback
  }

  function paint() {
    frame = 0
    const img = host.querySelector('img')
    const {width, height} = canvas.parentElement.getBoundingClientRect()
    if (!context || !width || !height) return
    const scale = Math.min(window.devicePixelRatio || 1, 2)
    const pixels = Math.round(width * scale)
    const lines = Math.round(height * scale)
    if (canvas.width !== pixels || canvas.height !== lines) {
      canvas.width = pixels
      canvas.height = lines
    }
    context.setTransform(pixels / width, 0, 0, lines / height, 0, 0)
    context.clearRect(0, 0, width, height)
    if (!img?.complete || !img.naturalWidth) return
    const strip = setting('band', 100, 300) / 7
    const depth = setting('depth', 18, 60)
    const center = interacting ? position : {x: .5, y: .5}
    const automaticAngle = Math.atan(.22 + .36 * center.y) * 180 / Math.PI
    const radians = setting('angle', automaticAngle, 360) * Math.PI / 180
    const reach = Math.hypot(width, height)
    const normalX = Math.cos(radians)
    const normalY = Math.sin(radians)
    const alongX = -normalY * reach
    const alongY = normalX * reach
    const gap = Math.min(1.5, strip * .16)
    const photo = photoRect(img)
    const glassWidth = width + 2 * depth
    const glassHeight = height + 2 * depth

    for (const [facet, color] of facetColors.entries()) {
      // Measure both the facet and its separator perpendicular to the glass.
      const start = (facet - facetColors.length / 2) * strip + gap / 2
      const x = center.x * width + start * normalX
      const y = center.y * height + start * normalY
      const endX = x + (strip - gap) * normalX
      const endY = y + (strip - gap) * normalY
      context.save()
      context.beginPath()
      context.moveTo(x - alongX, y - alongY)
      context.lineTo(endX - alongX, endY - alongY)
      context.lineTo(endX + alongX, endY + alongY)
      context.lineTo(x + alongX, y + alongY)
      context.closePath()
      context.clip()
      const offset = depth * (facet - 3) / 3
      context.drawImage(img, offset * normalX - depth + photo.x * glassWidth, offset * normalY - depth + photo.y * glassHeight,
        photo.width * glassWidth, photo.height * glassHeight)
      if (!host.hasAttribute('no-spectrum')) {
        context.globalAlpha = .32
        context.fillStyle = color
        context.fill()
      }
      // A fine bevel keeps neighboring strips legible even on a flat, bright image.
      context.globalAlpha = 1
      context.beginPath()
      context.moveTo(x - alongX, y - alongY)
      context.lineTo(x + alongX, y + alongY)
      context.strokeStyle = 'rgba(45, 52, 68, .38)'
      context.lineWidth = Math.min(2, strip / 3)
      context.stroke()
      context.restore()
    }
  }

  function refresh() {
    const active = interacting || host.hasAttribute('preview')
    canvas.classList.toggle('active', active || exitEdge !== null)
    if (!frame && active && !exitEdge) frame = requestAnimationFrame(paint)
  }

  function stopTravel() {
    travel?.cancel()
    travel = null
    exitEdge = null
  }

  function edgeAt(event, rect) {
    const distances = [
      [event.clientX - rect.left, 'translateX(-100%)'],
      [rect.right - event.clientX, 'translateX(100%)'],
      [event.clientY - rect.top, 'translateY(-100%)'],
      [rect.bottom - event.clientY, 'translateY(100%)']
    ]
    return distances.reduce((nearest, edge) => edge[0] < nearest[0] ? edge : nearest)[1]
  }

  function show() { interacting = true; refresh() }
  function hide() {
    pointerInside = false
    stopTravel()
    interacting = false
    refresh()
  }

  function follow(event) {
    const rect = canvas.parentElement.getBoundingClientRect()
    position = {x: clamp((event.clientX - rect.left) / rect.width), y: clamp((event.clientY - rect.top) / rect.height)}
    if (!pointerInside) {
      const edge = edgeAt(event, rect)
      const from = exitEdge === edge ? getComputedStyle(canvas).transform : edge
      stopTravel()
      pointerInside = true
      if (event.pointerType !== 'touch' && !reducedMotion.matches) {
        travel = canvas.animate([{transform: from}, {transform: 'none'}], {duration: 230, easing: 'ease-out'})
      }
    }
    show()
  }

  function leave(event) {
    if (!pointerInside) return
    if (event.pointerType === 'touch' || reducedMotion.matches) { hide(); return }
    // Freeze the last painted frame while it travels beyond the clipping surface.
    cancelAnimationFrame(frame)
    frame = 0
    const from = getComputedStyle(canvas).transform
    stopTravel()
    pointerInside = false
    interacting = false
    exitEdge = edgeAt(event, canvas.parentElement.getBoundingClientRect())
    travel = canvas.animate([{transform: from}, {transform: exitEdge}], {duration: 230, easing: 'ease-in', fill: 'forwards'})
    travel.onfinish = hide
  }

  for (const name of ['pointerenter', 'pointermove', 'pointerdown']) host.addEventListener(name, follow, options)
  host.addEventListener('pointerleave', leave, options)
  for (const name of ['blur', 'pointercancel']) host.addEventListener(name, hide, options)
  host.addEventListener('pointerup', event => { if (event.pointerType !== 'mouse') hide() }, options)
  host.addEventListener('focus', () => {
    if (host.matches(':focus-visible')) { stopTravel(); position = {x: .5, y: .5}; show() }
  }, options)
  host.addEventListener('keydown', event => {
    const delta = arrowSteps.get(event.key)
    if (!delta) return
    event.preventDefault()
    stopTravel()
    const [dx, dy] = delta
    position = {x: clamp(position.x + dx), y: clamp(position.y + dy)}
    show()
  }, options)
  host.addEventListener('load', refresh, {...options, capture: true})
  host.addEventListener('error', refresh, {...options, capture: true})
  const observer = new ResizeObserver(refresh)
  observer.observe(canvas)
  refresh()
  return {refresh, destroy() {
    stopTravel()
    listeners.abort()
    observer.disconnect()
    cancelAnimationFrame(frame)
    canvas.classList.remove('active')
  }}
}
