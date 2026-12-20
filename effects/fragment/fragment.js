// Draw one continuous contour map, then share it across all nine tiles.
function contourMap() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 750
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(750, 750)
  function elevation(x, y) {
    const u =
      x + 0.17 * Math.sin(4.4 * y + 0.7) + 0.08 * Math.cos(8 * y + 4 * x)
    const v = y + 0.16 * Math.sin(5 * x - y) + 0.05 * Math.cos(10 * x + y)
    return (
      Math.sin(5.3 * u + 2 * v) +
      0.76 * Math.cos(5.9 * v - 2 * u) +
      0.34 * Math.sin(8 * u + 4 * v)
    )
  }
  for (let y = 0; y < 750; y++) {
    for (let x = 0; x < 750; x++) {
      const u = x / 750,
        v = y / 750,
        h = elevation(u, v)
      const n = h * 8.3,
        gradient =
          Math.hypot(elevation(u + 0.001, v) - h, elevation(u, v + 0.001) - h) *
          8.3
      const line = Math.max(
        0,
        Math.min(1, 1.6 - Math.abs(n - Math.round(n)) / (gradient + 0.0004))
      )
      const grain = Math.random() * 8,
        tint = 7 * (1 - v) + h * 3
      const k = 4 * (750 * y + x)
      image.data[k] = 19 + tint + grain + line * 133
      image.data[k + 1] = 56 + tint + grain + line * 140
      image.data[k + 2] = 43 + tint + grain + line * 113
      image.data[k + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)
  return canvas.toDataURL()
}
let texture
const directions = [
  [-1, -1, -0.72],
  [0.04, -1, 0.35],
  [1, -0.94, 0.81],
  [-1, 0.05, 0.6],
  [0, 0, -0.34],
  [1, 0.08, -0.62],
  [-0.96, 1, -0.54],
  [0.09, 1, 0.47],
  [1, 1, 0.74]
]
const between = (low, high) => low + Math.random() * (high - low)

// Midpoint displacement gives each strike its own silhouette at several scales.
function fracture(a, b, maxBend = 8) {
  let points = [a, b]
  const length = Math.hypot(b.x - a.x, b.y - a.y)
  const rounds = Math.min(6, Math.max(2, Math.ceil(Math.log2(length / 4 || 1))))
  for (let i = 0; i < rounds; i++) {
    const next = [a]
    for (let j = 1; j < points.length; j++) {
      const start = points[j - 1], end = points[j]
      const span = Math.hypot(end.x-start.x, end.y-start.y)
      const kink = between(-1, 1) * Math.min(.24, maxBend / (span || 1))
      next.push({
        x: (start.x + end.x) / 2 - (end.y - start.y) * kink,
        y: (start.y + end.y) / 2 + (end.x - start.x) * kink
      }, end)
    }
    points = next
  }
  return points
}

function lightningPaths(waypoints) {
  const main = [waypoints[0]]
  for (let i = 1; i < waypoints.length; i++) main.push(...fracture(waypoints[i-1], waypoints[i]).slice(1))
  const paths = [{points:main, width:1.3}]
  const forks = Math.min(4, Math.max(1, Math.floor(main.length / 14)))
  for (let i = 0; i < forks; i++) {
    const j = Math.floor(between(1, main.length - 1))
    const start = main[j], prev = main[j-1]
    const angle = Math.atan2(start.y-prev.y, start.x-prev.x) + between(.5, 1.25) * (Math.random() < .5 ? -1 : 1)
    const reach = between(5, Math.min(27, main.length + 6))
    paths.push({points:fracture(start, {x:start.x+Math.cos(angle)*reach, y:start.y+Math.sin(angle)*reach}), width:.65})
  }
  return paths
}

export function createFragment(card) {
  card.classList.add('fragment-card')
  if (!getComputedStyle(card).getPropertyValue('--fragment-image').trim()) {
    texture ??= contourMap()
    card.style.setProperty('--map', `url(${texture})`)
  }
  const tiles = directions.map(([x, y, angle], i) => {
    const tile = document.createElement('span')
    tile.className = 'fragment-tile'
    tile.style.setProperty('--x', x)
    tile.style.setProperty('--y', y)
    tile.style.setProperty('--angle', angle)
    tile.style.setProperty('--i', i)
    tile.style.backgroundPosition = `${(i % 3) * 50}% ${Math.floor(i / 3) * 50}%`
    card.append(tile)
    return tile
  })
  const canvas = document.createElement('canvas')
  canvas.className = 'fragment-arcs'
  canvas.setAttribute('aria-hidden', 'true')
  card.append(canvas)
  let hover = false,
    pinned = false,
    keyboard = false,
    intensity = true,
    frame,
    timer,
    lastStrike = -Infinity,
    motion = true
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const listeners = new AbortController()
  const on = (name, fn) =>
    card.addEventListener(name, fn, { signal: listeners.signal })
  function state() {
    const joined = hover || pinned || keyboard
    const changed = card.classList.contains('is-joined') !== joined
    card.classList.toggle('is-joined', joined)
    card.setAttribute('aria-pressed', String(pinned))
    if (changed) restart()
  }
  on('pointerenter', (e) => {
    hover = e.pointerType === 'mouse'
    state()
  })
  on('pointerleave', () => {
    hover = false
    state()
  })
  on('focus', () => {
    keyboard = card.matches(':focus-visible')
    state()
  })
  on('blur', () => {
    keyboard = false
    state()
  })
  on('click', () => {
    pinned = !pinned
    keyboard = false
    state()
  })
  const ctx = canvas.getContext('2d')
  const pairs = []
  tiles.forEach((_, i) => {
    if (i % 3 < 2) pairs.push([i, i+1])
    if (i < 6) pairs.push([i, i+3])
  })
  const impacts = new Set()
  function fragmentGap(area, [a, b]) {
    const horizontal = b === a + 1
    const along = between(22, 78)
    const endpoints = [a, b].map((index, end) => {
      const edge = horizontal ? (end ? 'left' : 'right') : (end ? 'top' : 'bottom')
      const marker = document.createElement('span')
      marker.className = 'fragment-impact'
      marker.dataset.edge = edge
      marker.style.setProperty('--along', `${along + between(-9, 9)}%`)
      tiles[index].append(marker)
      const { left, top } = marker.getBoundingClientRect()
      return { point: { x: left - area.left, y: top - area.top }, marker }
    })
    if (Math.random() < .5) endpoints.reverse()
    const [source, target] = endpoints
    source.marker.remove()
    impacts.add(target.marker)
    const flash = target.marker.animate([
      { opacity: 0 }, { opacity: .85, offset: .12 }, { opacity: 0 }
    ], { duration: 330, easing: 'ease-out' })
    flash.onfinish = () => {
      target.marker.remove()
      impacts.delete(target.marker)
    }
    return lightningPaths([source.point, target.point])
  }
  function burst(area) {
    const available = [...pairs]
    const count = Math.floor(between(1, 4))
    return Array.from({ length: count }, () => {
      const index = Math.floor(Math.random() * available.length)
      return fragmentGap(area, available.splice(index, 1)[0])
    }).flat()
  }
  function perimeter(area) {
    const rect = card.getBoundingClientRect()
    const x = rect.left-area.left-3, y = rect.top-area.top-3
    const w = rect.width+6, h = rect.height+6
    const total = 2*(w+h)
    const start = between(0,total), end = start + total*between(.23,.48)
    const stops = [start]
    for (const corner of [w,w+h,2*w+h,total,total+w,total+w+h,total+2*w+h]) {
      if (corner > start && corner < end) stops.push(corner)
    }
    stops.push(end)
    return stops.map(distance => {
      const d = distance % total
      if (d < w) return {x:x+d,y}
      if (d < w+h) return {x:x+w,y:y+d-w}
      if (d < 2*w+h) return {x:x+2*w+h-d,y:y+h}
      return {x,y:y+total-d}
    })
  }
  function stop() {
    for (const marker of impacts) {
      marker.getAnimations().forEach(animation => animation.cancel())
      marker.remove()
    }
    impacts.clear()
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    ctx.clearRect(0,0,canvas.width,canvas.height)
  }
  function restart() {
    stop()
    if (!intensity || !motion || reduced.matches) return
    timer = setTimeout(strike, Math.max(between(110,240), 480 - (performance.now()-lastStrike)))
  }
  function strike() {
    if (!card.offsetWidth) { timer = setTimeout(strike, 600); return }
    const area = canvas.getBoundingClientRect()
    const scale = Math.min(2, devicePixelRatio)
    const width = Math.ceil(area.width*scale), height = Math.ceil(area.height*scale)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    ctx.setTransform(scale,0,0,scale,0,0)
    const joined = card.classList.contains('is-joined')
    const paths = joined ? lightningPaths(perimeter(area)) : burst(area)
    const duration = between(135,230)
    const {color, borderTopColor, outlineColor} = getComputedStyle(canvas)
    lastStrike = performance.now()
    function paint(now) {
      const age = (now-lastStrike)/duration
      ctx.clearRect(0,0,area.width,area.height)
      if (age >= 1) { timer = setTimeout(strike, between(440,1050)); return }
      ctx.globalAlpha = Math.pow(1-age,1.45)
      ctx.lineJoin = ctx.lineCap = 'round'
      for (const {points,width:weight} of paths) {
        ctx.beginPath()
        points.forEach(({x,y}, i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y))
        ctx.shadowColor = borderTopColor
        ctx.shadowBlur = 5*scale
        ctx.strokeStyle = color
        ctx.lineWidth = weight*2.2
        ctx.stroke()
        ctx.shadowBlur = 0
        ctx.strokeStyle = outlineColor
        ctx.lineWidth = weight
        ctx.stroke()
      }
      frame = requestAnimationFrame(paint)
    }
    paint(lastStrike)
  }
  reduced.addEventListener('change', restart, {signal:listeners.signal})
  restart()
  return {
    update({
      gap = 24,
      rotation = 12,
      speed = 650,
      glow = true,
      lightning = true,
      animate = true
    } = {}) {
      card.style.setProperty('--gap', `${gap}px`)
      card.style.setProperty('--rotation', `${rotation}deg`)
      card.style.setProperty('--speed', `${speed}ms`)
      card.classList.toggle('has-glow', glow)
      card.classList.toggle('has-motion', animate)
      canvas.hidden = !lightning
      if (intensity !== lightning || motion !== animate) {
        intensity = lightning
        motion = animate
        restart()
      }
    },
    destroy() {
      stop()
      listeners.abort()
      card.replaceChildren()
      card.classList.remove(
        'fragment-card',
        'has-glow',
        'has-motion',
        'is-joined'
      )
    }
  }
}
