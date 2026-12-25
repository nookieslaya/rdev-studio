import { Motion } from '../gesture.js'
const clamp = (v, l, h) => Math.max(l, Math.min(v, h))
const wall = { x: 0, y: 0, m: 0, I: 0, v: 0, w: 0, o: 0 }
// Resolve a contact at a world-space point along its normal and tangent.
function contact(a, b, x, y, n, t, depth) {
  if (depth <= 0 || !(a.m + b.m)) return
  const shift = (depth * 0.82) / (a.m + b.m)
  a.x += n * shift * a.m
  a.y += t * shift * a.m
  b.x -= n * shift * b.m
  b.y -= t * shift * b.m
  function impulse(nx, ny, limit) {
    const ra = (x - a.x) * ny - (y - a.y) * nx,
      rb = (x - b.x) * ny - (y - b.y) * nx
    const speed = (a.v - b.v) * nx + (a.w - b.w) * ny + a.o * ra - b.o * rb
    if (limit == null && speed < -240) {
      for (const body of [a, b]) {
        if (body.m) body.squash = Math.min(0.05, -speed / 14000)
        else if (body.el) {
          const direction = body === a ? 1 : -1
          body.o = clamp(
            body.o + direction * t * (x - body.x) * -speed * 0.000005,
            -1.3,
            1.3,
          )
        }
      }
    }
    const j = -speed / (a.m + b.m + ra * ra * a.I + rb * rb * b.I)
    const f =
      limit == null
        ? Math.max(0, j) * (speed < -100 ? 1.47 : 1)
        : clamp(j, -limit, limit)
    a.v += nx * f * a.m
    a.w += ny * f * a.m
    a.o += ra * f * a.I
    b.v -= nx * f * b.m
    b.w -= ny * f * b.m
    b.o -= rb * f * b.I
    return f
  }
  impulse(-t, n, 0.58 * impulse(n, t))
}
function ends(a, b) {
  for (const sign of [-1, 1]) {
    const x = a.x + sign * a.dx,
      y = a.y + sign * a.dy
    const k = clamp(
      ((x - b.x) * b.dx + (y - b.y) * b.dy) / (b.l * b.l || 1),
      -1,
      1,
    )
    const X = x - b.x - k * b.dx,
      Y = y - b.y - k * b.dy,
      d = Math.hypot(X, Y) || 0.001
    contact(
      a,
      b,
      x - (X * a.r) / d,
      y - (Y * a.r) / d,
      X / d,
      Y / d,
      a.r + b.r - d,
    )
  }
}
export const Toss = Base =>
  class extends Motion(Base) {
    setup() {
      for (const el of this.children) this.preserve(el, '--x', '--y', '--angle', '--squash')
      this.moved = false
      this.on(this, 'dragstart', (e) => {
        if (this.active && this.hasAttribute('data-live')) e.preventDefault()
      })
      this.on(this, 'pointerdown', (e) => {
        this.moved = false
        if (!this.active || !this.hasAttribute('data-live') || e.button || this.drag) return
        const a = this.items.find((a) => a.m && a.el.contains(e.target))
        if (!a) return
        this.drag = {
          a,
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          X: a.x,
          Y: a.y,
        }
      })
      this.on(window, 'pointermove', (e) => {
        const d = this.drag
        if (!d || d.id !== e.pointerId) return
        const x = e.clientX - d.x,
          y = e.clientY - d.y
        if (!this.moved && Math.hypot(x, y) < 5) return
        this.moved = true
        d.tx = d.X + x
        d.ty = d.Y + y
        this.quiet = 0
        this.run()
      })
      for (const type of ['pointerup', 'pointercancel', 'blur'])
        this.on(window, type, () => this.pause())
      this.on(
        this,
        'click',
        (e) => {
          if (this.moved && e.detail) {
            e.preventDefault()
            e.stopImmediatePropagation()
          }
        },
        { capture: true },
      )
    }
    pause() {
      if (this.drag && this.moved) {
        this.quiet = 0
        this.run()
      }
      this.drag = null
    }
    clean() {
      this.removeAttribute('data-live')
      for (const el of this.children) {
        for (const key of ['--x', '--y', '--angle', '--squash'])
          el.style.removeProperty(key)
        // Reading the attribute first makes Chrome really remove an empty one.
        if (!el.getAttribute('style')) el.removeAttribute('style')
      }
    }
    layout() {
      this.pause()
      this.clean()
      this.items = []
      if (this.still) return
      this.setAttribute('data-live', '')
      const W = (this.W = this.clientWidth),
        H = (this.H = this.clientHeight)
      if (!W || !H) return this.clean()
      let index = 0
      for (const el of this.children) {
        const width = el.offsetWidth
        if (!width) continue
        const r = el.offsetHeight / 2,
          l = Math.max(0, width / 2 - r),
          m = +!el.hasAttribute('data-fixed')
        if (width > W - 10) return this.clean()
        const i = m ? index++ : 0
        this.items.push({
          el,
          r,
          l,
          m,
          I: (m * 10) / (width ** 2 + 4 * r * r),
          x: m ? width / 2 + (W - width) * ((i * 0.618 + 0.13) % 1) : W / 2,
          y: m ? -r - 12 : H * 0.46,
          delay: i * 11,
          entered: !m,
          squash: 0,
          v: m * 85 * Math.sin(i * 7),
          w: m * 160,
          o: m * Math.cos(i * 4),
          a: 0,
        })
      }
      this.acc = this.quiet = 0
      this.paint()
    }
    paint() {
      for (const a of this.items) {
        const s = a.el.style
        s.setProperty('--x', a.x - a.l - a.r + 'px')
        s.setProperty('--y', a.y - a.r + 'px')
        s.setProperty('--squash', a.squash)
        s.setProperty('--angle', a.a + 'rad')
      }
    }
    tick(dt) {
      if (!this.hasAttribute('data-live') || this.quiet > 48) return false
      this.acc += dt * 120
      while (this.acc >= 1) {
        this.acc--
        for (const b of this.items) {
          if (b.delay > 0) {
            b.delay--
            continue
          }
          b.squash *= 0.84
          if (!b.m) b.o -= b.a * 1.35 + b.o * 0.095
          b.prevX = b.x
          b.prevY = b.y
          b.prevA = b.a
          const d = this.drag
          if (d?.a === b && this.moved) {
            b.v = clamp((d.tx - b.x) * 32, -1850, 1850)
            b.w = clamp((d.ty - b.y) * 32, -1850, 1850)
          } else b.w += b.m * 13
          b.x += b.v / 120
          b.y += b.w / 120
          b.a += b.o / 120
          b.o *= 0.986
          b.v *= 0.998
          b.dx = b.l * Math.cos(b.a)
          b.dy = b.l * Math.sin(b.a)
        }
        for (let pass = 0; pass < 10; pass++)
          for (const [i, b] of this.items.entries()) {
            if (b.delay || b.dx === undefined) continue
            for (let j = 0; j < i; j++) {
              const a = this.items[j]
              if (a.delay || a.dx === undefined) continue
              if (
                Math.abs(a.x - b.x) > a.l + b.l + a.r + b.r ||
                Math.abs(a.y - b.y) >
                  Math.abs(a.dy) + Math.abs(b.dy) + a.r + b.r
              )
                continue
              ends(a, b)
              ends(b, a)
            }
            for (const sign of [-1, 1]) {
              const x = b.x + b.dx * sign,
                y = b.y + b.dy * sign
              contact(b, wall, x, y, 1, 0, b.r - x)
              contact(b, wall, x, y, -1, 0, x + b.r - this.W)
              if (b.y > b.r + Math.abs(b.dy)) b.entered = true
              if (b.entered) contact(b, wall, x, y, 0, 1, b.r - y)
              contact(b, wall, x, y, 0, -1, y + b.r - this.H)
            }
          }
        this.quiet = this.items.some(
          (b) =>
            b.delay ||
            Math.abs(b.x - b.prevX) +
              Math.abs(b.y - b.prevY) +
              Math.abs(b.a - b.prevA) * (b.l + b.r) >
              0.25,
        )
          ? 0
          : this.quiet + 1
      }
      if (this.quiet > 48) for (const b of this.items) b.v = b.w = b.o = 0
      this.paint()
      return this.quiet <= 48
    }
  }
