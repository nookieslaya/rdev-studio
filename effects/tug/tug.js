import { numberSetting } from '../motion.js'
import { Motion } from '../gesture.js'
export const Tug = Base => class extends Motion(Base) {
  setup() {
    this.preserve(this, '--tug-body', '--tug-inner')
    this.num = numberSetting(this)
    const area = this.closest('[data-tug-area]') || window
    const release = () => {
      this.x = this.y = 0
      this.run()
    }
    this.on(area, 'pointermove', (e) => {
      if (!this.active || e.pointerType === 'touch') return
      const b = this.getBoundingClientRect()
      const x = e.clientX - b.left - b.width / 2,
        y = e.clientY - b.top - b.height / 2
      const distance = Math.hypot(
        Math.max(0, Math.abs(x) - b.width / 2),
        Math.max(0, Math.abs(y) - b.height / 2),
      )
      const reach = this.num('reach', 90, Number.MIN_VALUE)
      const t = Math.max(
        0,
        1 - distance / reach,
      )
      if (!t && !this.x && !this.y) return
      const force = this.num('strength', 0.35, 0, 1)
      const limit = this.num('max-pull', 0) || Infinity
      const pull = Math.min(force, limit / (Math.hypot(x, y) || 1)) * t * t * (3 - 2 * t)
      this.x = x * pull
      this.y = y * pull
      this.run()
    })
    this.on(area === window ? document : area, 'pointerleave', release)
    this.on(window, 'blur', release)
    this.on(window, 'scroll', release, { capture: true })
    this.on(window, 'resize', release)
    const squeeze = () => {
      if (!this.active) return
      this.values.press = { x: 1, v: -7 }
      this.run()
    }
    this.on(this, 'focusin', (e) => {
      if (e.target.matches(':focus-visible')) squeeze()
    })
    this.on(this, 'pointerdown', squeeze)
  }
  reset() {
    this.x = this.y = 0
    for (const key of ['body', 'inner'])
      this.style.removeProperty('--tug-' + key)
  }
  draw() {
    const s = this.spring('press', 1, 21, 0.48)
    let bodyX, bodyY
    for (const [part, k, m] of [
      ['body', 25, 1],
      ['inner', 17, 1.8],
    ]) {
      const x = this.spring(part + 'x', this.x * m, k, 0.46, 0)
      const y = this.spring(part + 'y', this.y * m, k, 0.46, 0)
      const cap = this.num('max-pull', 0)
      const factor = cap && part === 'body' ? Math.min(1, cap / (Math.hypot(x, y) || 1)) : 1
      // The spill wrapper already carries the body motion and scale.
      if (part === 'body') {
        bodyX = x * factor
        bodyY = y * factor
      }
      this.style.setProperty(
        '--tug-' + part,
        part === 'body'
          ? `translate3d(${bodyX}px,${bodyY}px,0) scale(${s})`
          : `translate3d(${x - bodyX}px,${y - bodyY}px,0)`,
      )
    }
  }
}
