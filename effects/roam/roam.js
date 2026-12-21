import { Motion } from '../gesture.js'
const wrap = (x, w) => x - w * Math.round(x / w)
export const Roam = Base =>
  class extends Motion(Base) {
    setup() {
      for (const el of this.children) this.preserve(el, '--pose', '--width', '--height', '--caption')
      this.on(this.parentElement || this, 'click', e => {
        if (e.target.closest('[data-roam-exit]')) this.removeAttribute('data-free')
      })
      this.first = this.moved = this.pointer = false
      this.x = this.y = this.v = this.w = 0
      this.on(this, 'dragstart', (e) => {
        if (this.active && this.hasAttribute('data-live')) e.preventDefault()
      })
      this.on(document, 'pointerdown', (e) => {
        if (e.target.closest('[data-roam-exit]')) return
        if (!this.contains(e.target)) {
          this.removeAttribute('data-free')
          return
        }
        if (!this.active || e.button || !this.hasAttribute('data-live')) return
        this.pointer = true
        this.moved = false
        this.pause()
        this.drag = {
          x: e.clientX,
          y: e.clientY,
          t: e.timeStamp,
          id: e.pointerId,
        }
        this.first =
          e.pointerType === 'touch' && !this.hasAttribute('data-free')
      })
      this.on(window, 'pointermove', (e) => {
        const d = this.drag
        if (!d || d.id !== e.pointerId) return
        const x = e.clientX - d.x,
          y = e.clientY - d.y
        if (!this.moved && Math.hypot(x, y) < 5) return
        this.moved = true
        const k = 1000 / Math.max(8, e.timeStamp - d.t)
        this.v = 0.55 * this.v + 0.45 * x * k
        this.w = 0.55 * this.w + 0.45 * y * k
        this.x += x
        this.y += y
        Object.assign(d, { x: e.clientX, y: e.clientY, t: e.timeStamp })
        this.run()
      })
      this.on(window, 'pointerup', (e) => {
        if (this.drag?.id !== e.pointerId) return
        if (this.first && !this.moved) this.setAttribute('data-free', '')
        if (e.timeStamp - this.drag.t > 80) this.v = this.w = 0
        this.drag = null
        this.run()
      })
      this.on(this, 'focusout', (e) => {
        if (e.relatedTarget?.matches?.('[data-roam-exit]')) return
        if (!this.contains(e.relatedTarget)) this.removeAttribute('data-free')
      })
      this.on(window, 'pointercancel', () => this.pause())
      this.on(
        this,
        'click',
        (e) => {
          if (!this.active || !e.detail) return
          if (this.moved || this.first) {
            e.preventDefault()
            e.stopImmediatePropagation()
            return
          }
          if (e.target === this)
            for (const { el, source } of this.copies) {
              const b = el.getBoundingClientRect()
              if (
                e.clientX >= b.left &&
                e.clientX <= b.right &&
                e.clientY >= b.top &&
                e.clientY <= b.bottom
              ) {
                source.click()
                break
              }
            }
        },
        { capture: true },
      )
      this.on(
        this,
        'wheel',
        (e) => {
          if (
            !this.active || !this.hasAttribute('data-live') ||
            e.ctrlKey ||
            (!this.drag && !this.matches(':focus-within'))
          )
            return
          e.preventDefault()
          this.x -= e.deltaX
          this.y -= e.deltaY
          this.run()
        },
        { passive: false },
      )
      this.on(document, 'keydown', (e) => {
        if (e.key === 'Escape') {
          this.removeAttribute('data-free')
          this.pause()
        }
        if (!this.active || !this.hasAttribute('data-live') || !this.contains(e.target)) return
        const dir = {
          ArrowLeft: [1, 0],
          ArrowRight: [-1, 0],
          ArrowUp: [0, 1],
          ArrowDown: [0, -1],
        }[e.key]
        if (!dir) return
        e.preventDefault()
        this.v = dir[0] * 1300
        this.w = dir[1] * 1300
        this.run()
      })
      this.on(
        window,
        'keydown',
        (e) => {
          if (e.key === 'Tab') this.pointer = false
        },
        { capture: true },
      )
      this.on(this, 'focusin', (e) => {
        if (this.active && this.hasAttribute('data-live') && !this.drag && !this.pointer) this.center(e.target)
      })
    }
    center(el) {
      const a = this.tiles?.find((a) => a.el === el)
      if (a) {
        this.pause()
        this.x = -a.x
        this.y = -a.y
        this.paint()
      }
    }
    pause() {
      this.drag = null
      this.v = this.w = 0
    }
    clean() {
      for (const { el } of this.copies || []) el.remove()
      this.copies = []
      for (const el of this.children)
        for (const k of ['--pose', '--width', '--height', '--caption'])
          el.style.removeProperty(k)
      this.removeAttribute('data-live')
      this.removeAttribute('data-free')
    }
    layout() {
      this.pause()
      this.clean()
      this.tiles = []
      if (this.still || !this.children.length) return
      this.setAttribute('data-live', '')
      const W = (this.W = this.clientWidth),
        H = (this.H = this.clientHeight)
      if (!W || !H) return this.clean()
      const step = Math.min(460, Math.max(230, W * 0.278)),
        row = Math.min(400, Math.max(225, H * 0.39))
      const count = this.children.length,
        rows = Math.max(1, Math.round(Math.sqrt(count * 0.65)))
      this.period = row * rows
      this.tiles = Array.from(this.children, (el, i) => {
        const j = i % rows,
          n = Math.ceil((count - j) / rows)
        return {
          el,
          x: (Math.floor(i / rows) + j * 0.46) * step,
          y: j * row,
          P: n * step,
          width: step - 30,
          height: row - 6,
        }
      })
      this.paint()
      this.center(document.activeElement)
    }
    paint() {
      const { W, H, period } = this
      const lean = Math.tanh(this.v / 1500) * 0.055,
        pitch = Math.tanh(this.w / 1500) * 0.045
      for (const copy of this.copies) copy.used = false
      for (const a of this.tiles) {
        const X = wrap(a.x + this.x, a.P),
          Y = wrap(a.y + this.y, period)
        const nx = Math.ceil((W / 2 + a.width) / a.P),
          ny = Math.ceil((H / 2 + a.height) / period)
        for (let i = -nx; i <= nx; i++)
          for (let j = -ny; j <= ny; j++) {
            const x = X + i * a.P,
              y = Y + j * period
            let el = a.el
            if (i || j) {
              if (
                Math.abs(x) > W / 2 + a.width ||
                Math.abs(y) > H / 2 + a.height
              )
                continue
              let copy = this.copies.find((c) => !c.used && c.source === el)
              if (!copy) {
                copy = { el: el.cloneNode(true), source: el }
                copy.el.inert = true
                copy.el.ariaHidden = 'true'
                this.append(copy.el)
                this.copies.push(copy)
              }
              copy.used = true
              copy.el.hidden = false
              el = copy.el
            }
            const u = Math.max(-0.72, Math.min(0.72, x / W)),
              v = Math.max(-0.72, Math.min(0.72, y / H)),
              s = 1 - 0.18 * (u * u + v * v)
            const Xp = W / 2 + x * (1 - 0.18 * u * u - 0.1 * v * v) - lean * y
            const Yp =
              H / 2 +
              y * (1 - 0.17 * v * v - 0.1 * u * u) +
              lean * x +
              pitch * y
            const bottom = Yp + (a.height * s) / 2
            const visible =
              Math.abs(Xp - W / 2) + a.width * 0.55 < W / 2 &&
              bottom > 145 &&
              bottom < H - (W <= 740 ? 135 : 88)
            el.style.setProperty('--caption', visible ? 'white' : 'transparent')
            el.style.setProperty('--width', a.width + 'px')
            el.style.setProperty('--height', a.height + 'px')
            el.style.setProperty(
              '--pose',
              `translate3d(${Xp - a.width / 2}px,${Yp - a.height / 2}px,0) rotate(${lean}rad) rotateY(${-u * 58 + lean * 90}deg) rotateX(${v * 55 - pitch * 90}deg) scale(${Math.max(0.4, s)})`,
            )
          }
      }
      for (const copy of this.copies) if (!copy.used) copy.el.hidden = true
    }
    tick(dt) {
      if (!this.hasAttribute('data-live')) return false
      if (this.drag && performance.now() - this.drag.t > 60) {
        this.v *= Math.exp(-14 * dt)
        this.w *= Math.exp(-14 * dt)
      }
      if (!this.drag) {
        this.x += this.v * dt
        this.y += this.w * dt
        this.v *= Math.exp(-4.4 * dt)
        this.w *= Math.exp(-4.4 * dt)
      }
      this.paint()
      return Math.hypot(this.v, this.w) > 3
    }
  }
