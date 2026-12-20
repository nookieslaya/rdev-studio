import { motion } from '../motion.js'
import { surface } from '../surface.js'

export function connectWarp(host) {
  const { canvas, resize, point } = surface(host)
  const ctx = canvas.getContext('2d')
  return motion(
    host,
    { attributeFilter: ['speed', 'strength', 'count', 'direction', 'style', 'class'] },
    ({ num, attr, signal, reduced, wake }) => {
      let w,
        h,
        speed,
        strength,
        down,
        stars = [],
        held = false,
        boost = 0,
        x = 0,
        y = 0,
        tx = 0,
        ty = 0
      function fit() {
        const size = resize()
        w = size.w
        h = size.h
        ctx.scale(size.ratio, size.ratio)
      }
      function setup() {
        fit()
        speed = num('speed', 0.7)
        strength = num('strength', 0.55, 0, 1)
        down = attr('direction') === 'down'
        const count = Math.floor(num('count', 750, 1, 10000))
        stars.length = Math.min(count, stars.length)
        while (stars.length < count) stars.push([Math.random() - 0.5, Math.random() - 0.5, Math.random()])
      }
      host.addEventListener(
        'pointermove',
        (e) => {
          if (reduced()) return
          const [a, b] = point(e)
          tx = (a - w / 2) * 0.52
          ty = (b - h / 2) * 0.52
          wake()
        },
        { signal },
      )
      host.addEventListener(
        'pointerdown',
        (e) => {
          if (e.button || reduced() || e.target.closest('a,button,input,textarea,select,[role=button]'))
            return
          held = true
          wake()
        },
        { signal },
      )
      for (const event of ['pointerup', 'pointercancel', 'blur'])
        window.addEventListener(event, () => (held = false), { signal })
      host.addEventListener(
        'pointerleave',
        () => {
          tx = ty = 0
          wake()
        },
        { signal },
      )
      function draw(dt) {
        const k = 1 - Math.exp(-dt / 180)
        boost += (Number(held) - boost) * k
        x += (tx - x) * k
        y += (ty - y) * k
        const rate = reduced() ? 0 : speed + boost * (3 + speed * 3)
        const style = getComputedStyle(host)
        const colors = ['color', 'accent'].map(
          (key, i) => style.getPropertyValue('--warp-' + key).trim() || ['#d7ecff', '#9184ff'][i],
        )
        ctx.clearRect(0, 0, w, h)
        for (const star of stars) {
          star[2] = (star[2] + rate * dt * 0.00019) % 1
          const [u, v, t] = star,
            z = down ? u + 0.5 : t,
            scale = 0.08 + 2 * z * z
          const dx = u * w * scale,
            dy = v * h * scale
          const a = down ? (v + 0.5) * w + x * z : w / 2 + x + dx
          const b = down ? t * h : h / 2 + y + dy
          const tail = strength * (0.018 * speed + 0.34 * boost) * z
          ctx.globalAlpha = Math.min(1, t * 12, (1 - t) * 15) * (0.16 + 0.84 * z)
          ctx.strokeStyle = colors[+(v > 0.29)]
          ctx.lineWidth = 0.5 + 2 * z * z
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(a, b)
          ctx.lineTo(a - (down ? 0 : dx * tail), b - (down ? 1 + tail * 180 : dy * tail + 0.01))
          ctx.stroke()
        }
        return rate > 0.001 || held || Math.abs(tx - x) + Math.abs(ty - y) > 0.1
      }
      return {
        setup,
        resize: fit,
        draw,
        finish() {
          held = false
          boost = x = y = tx = ty = 0
        },
      }
    },
  )
}
