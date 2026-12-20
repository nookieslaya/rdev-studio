import { motion } from '../motion.js'
export function connectDots(host) {
  const root = host.shadowRoot
  return motion(host, { attributes: true }, ({ signal, attr, num, wake, reduced }) => {
    const canvas = root.querySelector('canvas'),
      ctx = canvas.getContext('2d')
    let w,
      h,
      time = 0,
      spacing,
      size,
      speed,
      strength,
      pattern,
      colors,
      bins
    const waves = []
    const setup = () => {
      const sample = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
      spacing = num('spacing', 21, 6, 150)
      size = num('size', 3, 0.1, 30)
      speed = num('speed', 0.7, 0, 10)
      strength = num('strength', 0.65, 0, 1)
      pattern = attr('pattern')
      const style = getComputedStyle(host)
      const color = (key, d) => {
        sample.fillStyle = d
        sample.fillStyle = style.getPropertyValue('--dots-' + key)
        sample.fillRect(0, 0, 1, 1)
        return sample.getImageData(0, 0, 1, 1).data
      }
      const a = color('from', '#243964'),
        b = color('to', '#9cc4ff')
      bins = Array.from({ length: 24 }, () => [])
      colors = bins.map(
        (_, i) => 'rgb(' + [0, 1, 2].map((j) => a[j] + ((b[j] - a[j]) * i) / 23).join(',') + ')',
      )
      resize()
    }
    const resize = () => {
      const d = Math.min(devicePixelRatio, 2)
      canvas.width = (w = host.clientWidth) * d
      canvas.height = (h = host.clientHeight) * d
      ctx.setTransform(d, 0, 0, d, 0, 0)
    }
    function finish() {
      waves.length = 0
    }
    function draw(dt) {
      if (!w || !h) return
      if (!reduced()) time += dt * 0.001 * speed
      const t = time,
        s = Math.sin
      ctx.clearRect(0, 0, w, h)
      bins.forEach((b) => (b.length = 0))
      for (let y = (h % spacing) / 2; y < h; y += spacing)
        for (let x = (w % spacing) / 2; x < w; x += spacing) {
          let v =
            pattern === 'still'
              ? 0
              : pattern === 'rings'
                ? s(Math.hypot(x - w / 2, y - h / 2) / 25 - t * 2)
                : pattern === 'fronts'
                  ? s(x / 20 + y / 29 - t * 2)
                  : 0.5 * s(x / 72 + t + s(y / 60 - t)) +
                    0.3 * s(y / 44 + t * 1.3) +
                    0.2 * s((x + y) / 34 - t)
          for (const p of waves) {
            const z = (Math.hypot(x - p.x, y - p.y) - p.age * p.rate) / 28
            if (Math.abs(z) < 4) v += Math.cos(z * 2) * Math.exp(-z * z * 0.4) * (1 - p.age / p.life)
          }
          const i = Math.round(Math.max(0, Math.min(23, 11 + 12 * v)))
          bins[i].push(x, y + v * spacing * strength * 0.85)
        }
      bins.forEach((b, i) => {
        const r = size * (0.24 + i / 26)
        ctx.beginPath()
        for (let j = 0; j < b.length; j += 2) {
          ctx.moveTo(b[j] + r, b[j + 1])
          ctx.arc(b[j], b[j + 1], r, 0, 6.284)
        }
        ctx.fillStyle = colors[i]
        ctx.fill()
      })
      for (let i = waves.length - 1; i >= 0; i--) if ((waves[i].age += dt) > waves[i].life) waves.splice(i, 1)
      return waves.length || (pattern !== 'still' && speed)
    }
    let stamp = -100
    for (const type of ['pointermove', 'click'])
      host.addEventListener(
        type,
        (e) => {
          const big = type === 'click'
          if (reduced() || (!big && e.timeStamp - stamp < 80)) return
          stamp = e.timeStamp
          const box = canvas.getBoundingClientRect()
          waves.push({
            x: big && !e.detail ? w / 2 : e.clientX - box.left,
            y: big && !e.detail ? h / 2 : e.clientY - box.top,
            age: 0,
            rate: big ? 0.48 : 0.16,
            life: big ? 2400 : 560,
          })
          if (waves.length > 10) waves.shift()
          wake()
        },
        { signal },
      )

    return { setup, draw, finish, resize }
  })
}
