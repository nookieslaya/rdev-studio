import { Motion } from '../gesture.js'
export const Peek = Base =>
  class extends Motion(Base) {
    setup() {
      this.preserve(this, '--peek-field')
      const [front, back] = this.children
      if (!back) return
      const attrs = ['role', 'tabindex', 'aria-label', 'aria-pressed']
      const saved = attrs.map(key => this.getAttribute(key))
      const inert = [front.inert, back.inert]
      const restoreLabel = () => attrs.forEach((key, i) => {
        if (saved[i] == null) this.removeAttribute(key)
        else this.setAttribute(key, saved[i])
      })
      this.restore = () => {
        restoreLabel()
        front.inert = inert[0]
        back.inert = inert[1]
      }
      this.setAttribute('data-peek', '')
      const toggle = () => {
        const open = this.toggleAttribute('data-open')
        front.inert = open
        back.inert = !open
        if (this.getAttribute('label')?.trim()) this.setAttribute('aria-pressed', open)
        this.run()
      }
      front.inert = false
      back.inert = true
      const syncLabel = () => {
        const label = this.getAttribute('label')?.trim()
        if (!label) return restoreLabel()
        this.tabIndex = 0
        this.role = 'button'
        this.ariaLabel = label
        this.setAttribute('aria-pressed', this.hasAttribute('data-open'))
      }
      syncLabel()
      const labels = new MutationObserver(syncLabel)
      labels.observe(this, { attributeFilter: ['label'] })
      this.events.signal.addEventListener('abort', () => labels.disconnect())
      this.on(this, 'keydown', (e) => {
        if (this.getAttribute('label')?.trim() && e.target === this && ['Enter', ' '].includes(e.key)) {
          e.preventDefault()
          if (!e.repeat) toggle()
        }
      })
      this.ctx = document.createElement('canvas').getContext('2d')
      this.ctx.canvas.ariaHidden = 'true'
      this.append(this.ctx.canvas)
      this.time = 0
      const move = (e) => {
        if (!this.active || (e.pointerType === 'touch' && !e.buttons)) return
        const b = this.getBoundingClientRect(),
          x = e.clientX - b.left,
          y = e.clientY - b.top
        if (!this.head) this.head = { x, y, r: 0 }
        this.point = { x, y }
        this.run()
      }
      this.on(this, 'pointerdown', move)
      this.on(this, 'click', (e) => {
        if (
          (this.still || !e.detail) &&
          !e.target.closest('a,button,input,textarea,select')
        )
          toggle()
      })
      this.on(this, 'pointermove', move)
      for (const type of ['pointerleave', 'pointercancel', 'pointerup'])
        this.on(this, type, (e) => {
          if (type !== 'pointerup' || e.pointerType === 'touch')
            this.point = null
        })
    }
    pause() {
      this.point = null
    }
    layout() {
      if (!this.ctx) return
      this.drops = []
      this.head = null
      this.point = null
      this.style.removeProperty('--peek-field')
      const c = this.ctx,
        scale = Math.min(2, devicePixelRatio)
      c.canvas.width = this.clientWidth * scale
      c.canvas.height = this.clientHeight * scale
      c.scale(scale, scale)
      this.travel = 0
    }
    tick(dt) {
      if (!this.ctx || this.hasAttribute('data-open')) return false
      const w = this.clientWidth,
        h = this.clientHeight,
        R = Math.min(w, h) * 0.24,
        t = (this.time += dt)
      if (!R) return false
      const p = this.point || {
        x: w * (0.68 + 0.13 * Math.sin(t * 0.62)),
        y: h * (0.49 + 0.12 * Math.cos(t * 0.83)),
      }
      const a = (this.head ??= { ...p, r: R, dx: 0, dy: 0 })
      const k = 1 - Math.exp(-dt * (this.point ? 20 : 3))
      const dx = (p.x - a.x) * k,
        dy = (p.y - a.y) * k,
        d = Math.hypot(dx, dy)
      if (this.point) {
        const spacing = R * 0.49
        for (let l = spacing - this.travel; l <= d; l += spacing) {
          this.drops.push({
            x: a.x + (dx * l) / d,
            y: a.y + (dy * l) / d,
            age: 0,
            phase: t * 13 + l / R,
          })
        }
        this.travel = (this.travel + d) % spacing
      }
      a.x += dx
      a.y += dy
      a.r += (R - a.r) * (1 - Math.exp(-dt * 9))
      a.dx = (a.dx || 0) * Math.exp(-dt * 11) + dx
      a.dy = (a.dy || 0) * Math.exp(-dt * 11) + dy
      a.angle = Math.atan2(a.dy, a.dx)
      a.stretch = 1 + Math.min(0.57, (Math.hypot(a.dx, a.dy) / R) * 0.65)
      this.drops = this.drops.slice(-28).filter((b) => (b.age += dt) < 2.6)
      for (const b of this.drops) {
        b.y += R * dt * (0.06 + 0.09 * b.age)
        b.x += R * dt * 0.05 * Math.sin(t * 6 + b.phase)
        b.r =
          R *
          (0.36 * Math.exp(-b.age * 3) + 0.19 + 0.055 * Math.sin(b.phase)) *
          Math.min(1, (2.6 - b.age) / 1.2)
        b.stretch = 1 + 0.12 * Math.sin(b.phase + t * 7)
        b.angle = Math.PI / 2
      }
      // A zero border closes contours even when the pointer leaves the box.
      const step = Math.max(3, Math.max(w, h) / 380),
        W = Math.ceil(w / step) + 5,
        H = Math.ceil(h / step) + 5
      const field = new Float32Array(W * H)
      for (const b of [a, ...this.drops]) {
        const x = b.x / step + 2,
          y = b.y / step + 2,
          r = b.r / step,
          L = r * 2.7
        const cos = Math.cos(b.angle),
          sin = Math.sin(b.angle)
        for (
          let j = Math.max(1, Math.floor(y - L));
          j < Math.min(H - 1, y + L);
          j++
        ) {
          for (
            let i = Math.max(1, Math.floor(x - L));
            i < Math.min(W - 1, x + L);
            i++
          ) {
            const X = i - x,
              Y = j - y
            const u = (X * cos + Y * sin) / b.stretch,
              v = (Y * cos - X * sin) * Math.sqrt(b.stretch)
            let q = (u * u + v * v) / (r * r)
            if (b === a && q < 2) {
              const theta = Math.atan2(Y, X)
              q *=
                1 +
                0.105 * Math.sin(theta * 5 + t * 3) +
                0.06 * Math.cos(theta * 9 - t * 4) +
                0.034 * Math.sin(theta * 15 + t * 5)
            }
            field[j * W + i] += Math.max(0, 1 - q * 0.37) ** 3
          }
        }
      }
      const path = contour(field, W, step)
      this.style.setProperty(
        '--peek-field',
        path ? 'path(evenodd, "' + path + '")' : 'inset(100%)',
      )
      const c = this.ctx
      c.clearRect(0, 0, w, h)
      c.strokeStyle = 'rgba(255,251,224,.9)'
      c.lineWidth = 1.6
      c.stroke(new Path2D(path))
      return true
    }
    clean() {
      if (!this.ctx) return
      this.ctx.canvas.remove()
      this.ctx = null
      this.restore()
      this.restore = null
      this.removeAttribute('data-open')
      this.removeAttribute('data-peek')
      this.style.removeProperty('--peek-field')
    }
  }

// Marching squares. Each grid edge has a unique key shared by both cells.
function contour(f, W, step) {
  const links = new Map(),
    points = new Map()
  for (let n = 0; n < f.length - W; n++) {
    const mask =
      (f[n] > 0.25) +
      2 * (f[n + 1] > 0.25) +
      4 * (f[n + 1 + W] > 0.25) +
      8 * (f[n + W] > 0.25)
    if (!mask || mask === 15) continue
    const ids = [n, n + 1, n + 1 + W, n + W]
    const edges = []
    for (let i = 0; i < 4; i++) {
      const a = ids[i],
        b = ids[(i + 1) % 4]
      if (f[a] > 0.25 === f[b] > 0.25) continue
      const key = 2 * Math.min(a, b) + (i % 2)
      edges.push(key)
      if (points.has(key)) continue
      const t = (0.25 - f[a]) / (f[b] - f[a])
      const x = (a % W) + t * ((b % W) - (a % W)),
        y = Math.floor(a / W) + t * (Math.floor(b / W) - Math.floor(a / W))
      points.set(
        key,
        ((x - 2) * step).toFixed(1) + ' ' + ((y - 2) * step).toFixed(1),
      )
      links.set(key, [])
    }
    if (
      edges.length === 4 &&
      (mask === 5) === ids.reduce((sum, id) => sum + f[id], 0) < 1
    )
      edges.push(edges.shift())
    while (edges.length) {
      const a = edges.pop(),
        b = edges.pop()
      links.get(a).push(b)
      links.get(b).push(a)
    }
  }
  let path = ''
  for (const start of links.keys()) {
    let key = start
    path += 'M'
    while (links.has(key)) {
      path += points.get(key) + ' '
      const next = links.get(key)
      links.delete(key)
      key = next.find((k) => links.has(k))
    }
    path += 'Z'
  }
  return path
}
