import { numberSetting } from '../motion.js'

// Combine close, aligned neighbours transitively before placing any drops.
export function obstacles(host, rect, w, h, r, resize) {
  const boxes = []
  for (const el of host.querySelectorAll('[data-squish-avoid]')) {
    resize.observe(el)
    const b = el.getBoundingClientRect()
    if (!b.width || !b.height) continue
    let l = b.left - rect.left,
      t = b.top - rect.top,
      u = l + b.width,
      v = t + b.height
    for (let i = 0; i < boxes.length; ) {
      const q = boxes[i]
      const dx = Math.max(q.l - u, l - q.u),
        dy = Math.max(q.t - v, t - q.v)
      if ((dx <= 0 && dy <= Math.max(3 * r, h * 0.045)) || (dy <= 0 && dx <= 2 * r)) {
        l = Math.min(l, q.l)
        u = Math.max(u, q.u)
        t = Math.min(t, q.t)
        v = Math.max(v, q.v)
        boxes.splice(i, 1)
        i = 0
      } else i++
    }
    boxes.push({ l, t, u, v })
  }
  // Close strips too narrow to hold a drop against the viewport.
  const gap = 2 * r + 14
  return boxes.map(({ l, t, u, v }) => {
    const x = (l + u) / 2,
      y = (t + v) / 2
    return { x, y, a: x - l, b: y - t, left: l > gap, right: u < w - gap, top: t > gap, bottom: v < h - gap }
  })
}

function repel(p, boxes, r, placing = false) {
  const margin = 1.45 * r + 12
  for (const box of boxes) {
    const { a, b, left, right, top, bottom } = box
    if (!left && !right && !top && !bottom) continue
    const x = p.x - box.x,
      y = p.y - box.y
    const sx = right && (!left || x >= 0) ? 1 : -1,
      sy = bottom && (!top || y >= 0) ? 1 : -1
    const dx = left || right ? sx * x - a : -Infinity,
      dy = top || bottom ? sy * y - b : -Infinity
    if (dx >= margin + r || dy >= margin + r) continue
    // Round the corners and bow the long sides out towards their middle.
    const nx = Math.max(0, dx),
      ny = Math.max(0, dy)
    const dist = Math.sqrt(nx * nx + ny * ny)
    const side = dx > dy
    const along = side ? y / b : x / a
    const depth = margin + 0.72 * r * Math.max(0, 1 - along * along) - (dist || Math.max(dx, dy))
    if (depth <= 0) continue
    if (placing) return true
    const force = 0.46 * Math.min(r, depth)
    const tangent = Math.abs(along) < 1 ? Math.max(-0.6, Math.min(0.6, (1.44 * r * along) / (side ? b : a))) : 0
    p.ax += force * (dist ? (nx * sx) / dist : side ? sx : 0)
    p.ay += force * (dist ? (ny * sy) / dist : side ? 0 : sy)
    if (side && (tangent > 0 ? bottom : top)) p.ay += force * tangent
    if (!side && (tangent > 0 ? right : left)) p.ax += force * tangent
  }
  return false
}

export function seed(s, host, rect, resize) {
  const { w, h } = s
  const num = numberSetting(host)
  const amount = num('amount', 0.32, 0.15, 0.6)
  const size = num('size', 1, 0.4, 2)
  const n = Math.round(Math.min(700, Math.max(165, (w * h) / 2200)))
  const r = (s.r = Math.sqrt((w * h * amount) / n / 0.88))
  s.boxes = obstacles(host, rect, w, h, r, resize)
  s.cols = Math.ceil(w / (2 * r)) + 2
  s.grid = new Int32Array(s.cols * (Math.ceil(h / (2 * r)) + 2))
  s.data = new Float32Array(n * 3)
  s.points = []
  s.returning = 0
  const pools = [
    [0.72, 0.42, 0, 26],
    [0.41, 0.13, 1, 16],
    [0.96, 0.79, 1, 13],
    [0.06, 0.32, 0, 9],
    [0.63, 0.98, 2, 7],
    [0.94, 0.26, 1, 5],
    [0.23, 0.22, 2, 2],
    [0.52, 0.38, 1, 1],
    [0.81, 0.06, 0, 3],
  ]
  let rand = 7321
  function random() {
    rand = (rand * 16807) % 2147483647
    return rand / 2147483647
  }
  for (let k = 0; s.points.length < n; k++) {
    let [x, y, d, weight] = pools[k] || [random(), random(), k % 3, 0.12 + random() ** 4 * 3]
    if (w < 650 && k === 0) {
      x = 0.65
      y = 0.31
    }
    const total = Math.max(1, Math.round(n * weight * 0.01 * size))
    for (let j = 0; j < total && s.points.length < n; j++) {
      const angle = j * 2.39996,
        rad = Math.sqrt(j) * r * 0.53
      const px = x * w + Math.cos(angle) * rad * 1.17
      const py = y * h + Math.sin(angle) * rad * 0.87 + Math.sin(((px - x * w) / r) * 0.54) * rad * 0.32
      s.data[s.points.length * 3 + 2] = d
      const p = { x: px, y: py, d, vx: 0, vy: 0, ax: 0, ay: 0, next: -1, near: 0, foreign: 0 }
      for (let attempt = 0; attempt < 128 && repel(p, s.boxes, r, true); attempt++) {
        const spread = attempt < 48 ? r * (2 + attempt * 0.32) : Math.max(w, h)
        p.x = Math.max(0, Math.min(w, px + (random() - 0.5) * spread))
        p.y = Math.max(0, Math.min(h, py + (random() - 0.5) * spread))
      }
      s.points.push(p)
    }
  }
}

export function step(s, idle) {
  const { points, grid, cols, r, w, h, boxes, touches } = s
  grid.fill(-1)
  for (let i = 0; i < points.length; i++) {
    const p = points[i]
    p.ax = p.ay = p.near = p.foreign = 0
    // The displaced film slowly pulls liquid back after a stroke.
    if (s.returning) {
      p.ax += (p.homeX - p.x) * 0.0014
      p.ay += (p.homeY - p.y) * 0.0014
    }
    const x = Math.min(cols - 2, Math.max(1, 1 + Math.floor(p.x / (2 * r))))
    const y = Math.min(grid.length / cols - 2, Math.max(1, 1 + Math.floor(p.y / (2 * r))))
    const cell = x + y * cols
    for (let row = cell - cols; row <= cell + cols; row += cols) {
      for (let c = row - 1; c <= row + 1; c++) {
        for (let j = grid[c]; j >= 0; j = points[j].next) {
          const q = points[j],
            dx = p.x - q.x,
            dy = p.y - q.y
          const len = Math.sqrt(dx * dx + dy * dy) + 0.0001,
            t = len / r
          if (t >= 2) continue
          const separate = !s.mix && p.d !== q.d
          if (separate) {
            p.foreign++
            q.foreign++
          }
          if (!separate && t < 1.6) {
            p.near++
            q.near++
          }
          const force = separate
            ? Math.max(0, 1.76 - t) * 0.13
            : t < 1.06
              ? (1.06 - t) * 0.19
              : -(touches.length ? 0.009 : 0.016) * Math.sin((t - 1.06) * 3.34)
          const drag = (2 - t) * 0.026
          const fx = (dx / len) * r * force + (q.vx - p.vx) * drag
          const fy = (dy / len) * r * force + (q.vy - p.vy) * drag
          p.ax += fx
          p.ay += fy
          q.ax -= fx
          q.ay -= fy
        }
      }
    }
    p.next = grid[cell]
    grid[cell] = i
  }
  if (s.touches.length && !s.returning) {
    for (const p of points) {
      p.homeX = p.x
      p.homeY = p.y
    }
    s.returning = 240
  }
  if (s.returning && !s.touches.length) s.returning--
  let active = false
  s.dents.fill(0)
  for (let i = touches.length - 1; i >= 0; i--) {
    const f = touches[i]
    if (f.life > 0 && !--f.life) f.power = 0
    f.z += (f.power - f.z) * (f.power ? 0.105 : 0.07)
    if (!f.power && f.z < 0.002) {
      touches.splice(i, 1)
      continue
    }
    active ||= Math.abs(f.z - f.power) > 0.001 || f.life > 0
    s.dents[i * 3] = f.x
    s.dents[i * 3 + 1] = f.y
    s.dents[i * 3 + 2] = f.z
  }
  let index = 0
  for (const p of points) {
    if (idle) {
      p.ax += r * 0.001 * Math.sin(p.y / 150 + s.time * 0.005)
      p.ay += r * 0.001 * Math.cos(p.x / 170 - s.time * 0.004)
    }
    for (let i = 0; i < touches.length; i++) {
      const f = touches[i],
        dx = f.x - f.oldX,
        dy = f.y - f.oldY
      const t = Math.max(0, Math.min(1, ((p.x - f.oldX) * dx + (p.y - f.oldY) * dy) / (dx * dx + dy * dy + 0.001)))
      const x = p.x - f.oldX - t * dx,
        y = p.y - f.oldY - t * dy
      const dist = Math.hypot(x, y) + 0.01
      const reach = Math.min(155, Math.max(78, r * 5)) * (0.48 + 0.65 * f.z)
      const force = Math.max(0, 1 - dist / reach) * f.z
      const drag = (0.24 * force) / (1 + Math.hypot(dx, dy) / 50)
      p.ax += (force * r * 0.32 * x) / dist + drag * dx
      p.ay += (force * r * 0.32 * y) / dist + drag * dy
    }
    // A gentle buoyancy bias lets isolated inclusions escape their cage.
    if (!s.mix && !touches.length && p.foreign >= 2 && p.near < 4) {
      p.ay -= r * 0.0025 * (4 - p.near)
    }
    repel(p, boxes, r)
    p.ax += (Math.max(0, 0.35 * r - p.x) - Math.max(0, p.x - w + 0.35 * r)) * 0.11
    p.ay += (Math.max(0, 0.35 * r - p.y) - Math.max(0, p.y - h + 0.35 * r)) * 0.11
    p.vx = (p.vx + p.ax) * s.damping
    p.vy = (p.vy + p.ay) * s.damping
    const scale = Math.min(1, (0.38 * r) / (Math.sqrt(p.vx * p.vx + p.vy * p.vy) + 0.001))
    p.x += p.vx *= scale
    p.y += p.vy *= scale
    active ||= Math.abs(p.vx) + Math.abs(p.vy) > Math.max(0.085, r * 0.005)
    // A crowded or fully covered bag may have no legal placement.
    const covered = boxes.some((b) => Math.abs(p.x - b.x) <= b.a + r && Math.abs(p.y - b.y) <= b.b + r)
    s.data[index++] = covered ? -3 * r : p.x
    s.data[index++] = p.y
    index++
  }
  for (let i = 0; i < touches.length; i++) {
    const f = touches[i]
    f.oldX = f.x
    f.oldY = f.y
  }
  return active
}
