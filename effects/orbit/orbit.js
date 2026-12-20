import { motion } from '../motion.js'
import { surface } from '../surface.js'

function perimeter(host, w, h) {
  const style = getComputedStyle(host)
  const corners = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map((key) => {
    const [a, b = a] = style['border' + key + 'Radius'].split(' ')
    const px = (s, n) => parseFloat(s) * (s.endsWith('%') ? n / 100 : 1) || 0
    return [px(a, w), px(b, h)]
  })
  let scale = 1
  corners.forEach((c, i) => {
    const axis = i % 2
    scale = Math.min(scale, (axis ? h : w) / (c[axis] + corners[(i + 1) % 4][axis]))
  })
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  let d = 'M ' + corners[0][0] * scale + ' 0'
  for (const i of [1, 2, 3, 0]) {
    const [x, y] = corners[i].map((n) => n * scale)
    const a = i === 1 || i === 2 ? w : 0,
      b = i >= 2 ? h : 0
    const u = a ? w - x : x,
      v = b ? h - y : y
    d += ' L ' + (i % 2 ? [u, b] : [a, v]) + ' A ' + [x, y, 0, 0, 1, ...(i % 2 ? [a, v] : [u, b])]
  }
  path.setAttribute('d', d + ' Z')
  const length = path.getTotalLength()
  return Array.from({ length: Math.ceil(length) }, (_, i) => path.getPointAtLength(i))
}

// One soft spot of light. Many of them along the edge make an even glow.
const spot = 24
function glow(color) {
  const c = document.createElement('canvas'),
    g = c.getContext('2d')
  c.width = c.height = spot * 4
  const fill = g.createRadialGradient(spot * 2, spot * 2, 0, spot * 2, spot * 2, spot * 2)
  for (let i = 0; i <= 8; i++) fill.addColorStop(i / 8, 'rgba(0,0,0,' + (1 - i / 8) ** 2 + ')')
  g.fillStyle = fill
  g.fillRect(0, 0, c.width, c.width)
  g.globalCompositeOperation = 'source-in'
  g.fillStyle = color
  g.fillRect(0, 0, c.width, c.width)
  return c
}

export function connectOrbit(host) {
  const { canvas, resize, point } = surface(host),
    ctx = canvas.getContext('2d')
  return motion(
    host,
    { attributeFilter: ['speed', 'length', 'count', 'style', 'class'] },
    ({ num, wake, signal, reduced }) => {
      let points = [],
        position = 0,
        target = null,
        w,
        h,
        light,
        lit
      function fit() {
        const size = resize()
        w = size.w
        h = size.h
        ctx.scale(size.ratio, size.ratio)
        points = w && h ? perimeter(host, w, h) : []
        target = null
      }
      function move(e) {
        if (reduced()) return
        const [x, y] = point(e)
        let best = Infinity
        points.forEach((p, i) => {
          const distance = (x - p.x) ** 2 + (y - p.y) ** 2
          if (distance < best) {
            best = distance
            target = i
          }
        })
        wake()
      }
      for (const event of ['pointerenter', 'pointermove', 'pointerdown'])
        host.addEventListener(event, move, { signal })
      for (const event of ['pointerleave', 'pointercancel', 'pointerup'])
        host.addEventListener(
          event,
          (e) => {
            if (event !== 'pointerup' || e.pointerType === 'touch') {
              target = null
              wake()
            }
          },
          { signal },
        )
      function draw(dt) {
        const n = points.length
        if (!n) return false
        const speed = reduced() ? 0 : num('speed', 120)
        const count = Math.floor(num('count', 1, 1, 3)),
          length = n * num('length', 0.35, 0.01, 1)
        position = ((position % n) + n) % n
        const distance = ((target - position + n * 1.5) % n) - n / 2
        if (target === null) position += (dt * speed) / 1000
        else position += Math.abs(distance) < 0.5 ? distance : distance * (1 - Math.exp(-dt / 75))
        const style = getComputedStyle(canvas)
        ctx.clearRect(0, 0, w, h)
        ctx.strokeStyle = style.color
        ctx.lineWidth = 2 * parseFloat(style.outlineWidth)
        if (lit !== style.color) light = glow((lit = style.color))
        ctx.lineCap = 'butt'
        ctx.lineJoin = 'round'
        const at = (i) => points[((Math.round(i) % n) + n) % n]
        for (let j = 0; j < count; j++) {
          const head = position + (j * n) / count
          for (let i = 0; i < 96; i++) {
            const start = head - (length * i) / 96,
              end = start - length / 96
            ctx.beginPath()
            const p = at(start)
            ctx.moveTo(p.x, p.y)
            for (let k = start - 1; k > end; k--) ctx.lineTo(at(k).x, at(k).y)
            ctx.lineTo(at(end).x, at(end).y)
            const alpha = Math.min(1, (i + 1) / 12) * (1 - i / 96) ** 1.5
            ctx.globalAlpha = alpha
            ctx.stroke()
            ctx.globalAlpha = alpha * Math.min(0.3, (length / 96 / spot) * 0.45)
            ctx.drawImage(light, p.x - spot, p.y - spot, spot * 2, spot * 2)
          }
        }
        return target === null ? speed : Math.abs(distance) > 0.5
      }
      return {
        setup: fit,
        resize: fit,
        draw,
        finish() {
          target = null
          position = points.length * 0.23
        },
      }
    },
  )
}
