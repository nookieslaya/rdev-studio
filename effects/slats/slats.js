import {photoRect} from '../photo-rect.js'

export function createSlats(host, surface) {
  const button = surface.querySelector('button')
  const strips = surface.querySelector('.strips')
  const whole = surface.querySelector('.whole')
  const events = new AbortController()
  const options = {signal: events.signal}
  let side = 'left'
  let hovering = false
  let pinned = false

  // In local coordinates u spans the strip and v runs from its entry end.
  // The moving bevel joins the near end while the far end still has a gap.
  function seamPolygon(front, vertical, reverse) {
    const bevel = front + 22
    const points = [[0, -24], [100, -24], [100, front], [88, bevel],
      [88, 124], [12, 124], [12, bevel], [0, front]]
    const vertices = points.map(([u, v]) => {
      const length = reverse ? 100 - v : v
      const [x, y] = vertical ? [u, length] : [length, u]
      return `${x}% ${y}%`
    })
    return `polygon(${vertices.join(', ')})`
  }

  function order() {
    const vertical = !surface.classList.contains('horizontal')
    const across = vertical ? ['left', 'right'].includes(side) : ['top', 'bottom'].includes(side)
    const reverse = side === 'right' || side === 'bottom'
    surface.classList.toggle('lengthwise', !across)
    surface.style.setProperty('--split-clip', seamPolygon(-22, vertical, reverse))
    surface.style.setProperty('--joined-clip', seamPolygon(100, vertical, reverse))
    const items = [...strips.children]
    items.forEach((strip, index) => {
      const rank = reverse ? items.length - 1 - index : index
      const delay = across ? 270 * rank / (items.length - 1) : 0
      strip.style.setProperty('--delay', `${delay}ms`)
    })

  }

  // Size and position of the photo as a background of one piece: a strip or the whole box.
  // `pieces` says how many pieces share the box along each axis, `index` which one this is.
  function background(photo, pieces, index) {
    const axis = (start, length, count, place) => {
      const size = length * count
      return [size, Math.abs(1 - size) < 1e-6 ? 0 : (start * count - place) / (1 - size)]
    }
    const [width, x] = axis(photo.x, photo.width, pieces[0], index[0])
    const [height, y] = axis(photo.y, photo.height, pieces[1], index[1])
    return {backgroundSize: `${width * 100}% ${height * 100}%`, backgroundPosition: `${x * 100}% ${y * 100}%`}
  }

  function refresh() {
    const img = host.querySelector('img')
    const ready = Boolean(img?.complete && img.naturalWidth)
    surface.classList.toggle('ready', ready)
    if (!ready) return
    const count = Math.max(3, Math.min(24, Math.round(Number(host.getAttribute('count')) || 9)))
    const horizontal = host.getAttribute('orientation') === 'horizontal'
    surface.classList.toggle('horizontal', horizontal)
    surface.style.setProperty('--photo', `url(${JSON.stringify(img.currentSrc || img.src)})`)
    button.setAttribute('aria-label', host.getAttribute('aria-label') || img.alt || 'Line up the photo strips')
    if (strips.childElementCount !== count) {
      const parts = Array.from({length: count}, (_, index) => {
        const part = document.createElement('span')
        part.className = 'strip'
        const shift = (index % 2 === 0 ? -1 : 1) * (4 + index % 3 * 2)
        part.style.setProperty('--shift', `${shift}%`)
        return part
      })
      strips.replaceChildren(...parts)
    }
    const photo = photoRect(img)
    for (const [index, strip] of [...strips.children].entries()) {
      Object.assign(strip.style, background(photo, horizontal ? [1, count] : [count, 1], horizontal ? [0, index] : [index, 0]))
    }
    Object.assign(whole.style, background(photo, [1, 1], [0, 0]))
    order()
  }
  function setSide(event) {
    const rect = button.getBoundingClientRect()
    const distances = {left:event.clientX - rect.left, right:rect.right - event.clientX, top:event.clientY - rect.top, bottom:rect.bottom - event.clientY}
    side = Object.keys(distances).reduce((a, b) => distances[a] <= distances[b] ? a : b)
    order()
  }
  function state() {
    surface.classList.toggle('joined', hovering || pinned)
    button.setAttribute('aria-pressed', String(pinned))
  }
  button.addEventListener('pointerenter', event => {
    const changingEdge = !surface.classList.contains('joined')
    if (changingEdge) surface.classList.add('orienting')
    setSide(event)
    // Commit the edge-specific starting polygon before switching to joined.
    if (strips.firstElementChild) getComputedStyle(strips.firstElementChild).clipPath
    surface.classList.remove('orienting')
    hovering = event.pointerType !== 'touch'
    state()
  }, options)
  button.addEventListener('pointerleave', () => { hovering = false; state() }, options)
  button.addEventListener('click', event => {
    if (event.pointerType === 'mouse') return
    pinned = !pinned
    state()
  }, options)
  host.addEventListener('load', refresh, {...options, capture:true})
  host.addEventListener('error', refresh, {...options, capture:true})
  surface.querySelector('slot').addEventListener('slotchange', refresh, options)
  const changes = new MutationObserver(refresh)
  changes.observe(host, {subtree:true, childList:true, attributes:true, attributeFilter:['alt','aria-label','src','srcset','orientation','count','style','class']})
  const size = new ResizeObserver(refresh)
  size.observe(surface)
  refresh()
  return () => { events.abort(); changes.disconnect(); size.disconnect(); surface.classList.remove('ready','joined'); button.setAttribute('aria-pressed','false') }
}
