import { Motion } from '../gesture.js'
export const Trail = Base => class extends Motion(Base) {
  setup() {
    this.photos = [...this.querySelectorAll(':scope>img')]
    this.count = 0
    this.layer = document.createElement('div')
    this.layer.className = 'trail-field'
    this.layer.setAttribute('aria-hidden', 'true')
    this.append(this.layer)
    this.on(this, 'pointerdown', (e) => {
      if (e.pointerType === 'touch') {
        this.last = null
        this.move(e)
      }
    })
    this.on(this, 'pointermove', (e) => this.move(e))
    for (const type of ['pointerleave', 'pointercancel', 'pointerup'])
      this.on(this, type, () => {
        this.last = null
      })
    this.on(document, 'keydown', () => {
      if (this.active) this.reset()
    })
    this.on(this, 'focusin', (e) => {
      if (e.target.matches(':focus-visible')) this.reset()
    })
    this.on(window, 'resize', () => this.reset())
  }
  reset() {
    this.last = null
    this.removeAttribute('data-drawing')
    for (const animation of this.layer.getAnimations({ subtree: true }))
      animation.cancel()
    this.layer.replaceChildren()
  }
  move(e) {
    if (!this.active || !this.photos.length || !e.isPrimary) return
    const b = this.getBoundingClientRect()
    const x = e.clientX - b.left,
      y = e.clientY - b.top
    const gap = Math.min(112, Math.max(28, b.width * 0.078))
    if (!this.last) {
      this.last = { x, y }
      this.drop(x, y)
      return
    }
    const dx = x - this.last.x,
      dy = y - this.last.y,
      d = Math.hypot(dx, dy)
    if (e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) return
    for (let n = 1; n <= Math.floor(d / gap); n++) {
      this.last.x += (dx * gap) / d
      this.last.y += (dy * gap) / d
      this.drop(this.last.x, this.last.y, n - 1)
    }
  }
  drop(x, y, order = 0) {
    this.setAttribute('data-drawing', '')
    const i = this.count++,
      img = new Image()
    img.src = this.photos[i % this.photos.length].src
    img.style.left = x + 'px'
    img.style.top = y + 'px'
    this.layer.append(img)
    const angle = [-11, 7, -4, 14, -7, 4][i % 6]
    const pose = (scale, a) => `rotate(${a}deg) scale(${scale})`
    const motion = img.animate(
      [
        {
          transform: pose(0.28, angle * 2),
          easing: 'cubic-bezier(.15,.83,.3,1)',
        },
        {
          transform: pose(1.055, angle * 0.9),
          offset: 0.11,
          easing: 'ease-in-out',
        },
        { transform: pose(1, angle), offset: 0.19 },
        {
          transform: pose(1, angle),
          offset: 0.79,
          easing: 'cubic-bezier(.63,0,.32,1)',
        },
        { transform: pose(0, angle * 1.6) },
      ],
      { duration: 2350 + order * 10, fill: 'forwards' },
    )
    motion.onfinish = () => img.remove()
  }
}
