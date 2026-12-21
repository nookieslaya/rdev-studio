import { Motion } from '../gesture.js'
export const Pointer = Base => class extends Motion(Base) {
  setup() {
    const el = (this.layer = document.createElement('div'))
    el.className = 'pointer-shape'
    el.setAttribute('aria-hidden', 'true')
    this.append(el)
    this.on(document, 'pointerdown', (e) => {
      if (!this.contains(e.target)) clear()
    })
    for (const strip of this.querySelectorAll('[data-pointer="Drag"]')) {
      if (!strip.hasAttribute('tabindex')) {
        strip.tabIndex = 0
        this.events.signal.addEventListener('abort', () => strip.removeAttribute('tabindex'))
      }
      this.on(strip, 'dragstart', e => e.preventDefault())
      this.on(strip, 'keydown', e => {
        if (e.target !== strip || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return
        e.preventDefault()
        strip.scrollLeft += e.key === 'ArrowRight' ? 48 : -48
      })
      this.on(strip, 'wheel', (e) => {
        if (e.ctrlKey || e.shiftKey || e.deltaX || !e.cancelable) return
        const before = strip.scrollLeft
        const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? strip.clientWidth : 1
        strip.scrollLeft += e.deltaY * unit * (strip.matches(':dir(rtl)') ? -1 : 1)
        if (strip.scrollLeft !== before) e.preventDefault()
      }, { passive: false })
      let origin, start, moved
      this.on(strip, 'pointerdown', (e) => {
        if (!e.isPrimary || e.button !== 0) return
        moved = false
        start = e.clientX
        origin = { left: strip.scrollLeft + start, id: e.pointerId }
      })
      this.events.signal.addEventListener('abort', () => {
        if (origin && strip.hasPointerCapture(origin.id)) strip.releasePointerCapture(origin.id)
      })
      for (const type of ['pointerup', 'pointercancel', 'blur'])
        this.on(window, type, () => { origin = null })
      this.on(strip, 'click', e => {
        if (moved && e.detail) {
          e.preventDefault()
          e.stopImmediatePropagation()
        }
      }, {capture:true})
      this.on(window, 'pointermove', (e) => {
        if (origin?.id !== e.pointerId || (!moved && Math.abs(start - e.clientX) < 5)) return
        moved = true
        if (e.isTrusted && e.buttons && !strip.hasPointerCapture(e.pointerId)) strip.setPointerCapture(e.pointerId)
        strip.scrollLeft = origin.left - e.clientX
      })
    }
    const clear = () => {
      this.stop()
      this.reset()
    }
    const move = (e) => {
      if (
        !this.active ||
        e.pointerType === 'touch' ||
        e.target.closest('input,textarea,select,[contenteditable]')
      )
        return clear()
      this.track(e.target, e.clientX, e.clientY, false, !!e.buttons)
    }
    for (const event of [
      'pointermove',
      'pointerover',
      'pointerdown',
      'pointerup',
    ])
      this.on(this, event, move)
    this.on(this, 'pointerleave', () => {
      if (!this.keys) clear()
    })
    this.on(this, 'pointercancel', clear)
    this.on(window, 'blur', clear)
    this.on(window, 'resize', clear)
    this.on(
      window,
      'scroll',
      () => {
        if (this.keys) return this.focusBox()
        if (this.down) return
        if (el.hidden) return
        const target = document.elementFromPoint(this.x, this.y)
        if (target && this.contains(target))
          move({ target, clientX: this.x, clientY: this.y })
        else clear()
      },
      { capture: true },
    )
    this.on(this, 'focusin', (e) => {
      if (
        this.active &&
        e.target.matches(
          ':focus-visible:not(input,textarea,select,[contenteditable])',
        )
      )
        this.focusBox()
    })
    this.on(this, 'focusout', () => {
      if (this.keys) clear()
    })
  }
  focusBox() {
    const a = document.activeElement
    if (this.contains(a)) this.track(a, 0, 0, true, false)
  }
  reset() {
    this.layer.hidden = true
    this.keys = false
    this.removeAttribute('data-tracking')
  }
  track(target, x, y, keys, down) {
    Object.assign(this, { x, y, keys, down })
    this.toggleAttribute('data-tracking', !keys)
    const match = keys ? target : target.closest('[data-pointer],a,button,[role=button],[role=link]')
    const item = this.contains(match) ? match : null
    const label = !keys && item?.dataset.pointer
    const disc = !item && target.closest('h1,h2,h3')
    // Display capitals measure about 0.7em.
    const size = label ? 88 : disc
      ? parseFloat(getComputedStyle(disc).fontSize) * 0.63
      : 15
    let w = size,
      h = size,
      r = size / 2,
      angle = 0
    const box = item && !label
    if (box) {
      const b = item.getBoundingClientRect()
      w = b.width + 10
      h = b.height + 10
      const radius = getComputedStyle(item).borderTopLeftRadius
      r = Math.min(
        w / 2,
        h / 2,
        (parseFloat(radius) || 0) *
          (radius.includes('%') ? Math.min(w, h) / 100 : 1) +
          5,
      )
      angle = keys
        ? 0
        : Math.min(3, Math.max(-3, (x - b.left - b.width / 2) * 0.05))
      x = b.left + b.width / 2
      y = b.top + b.height / 2
    }
    const rect = this.getBoundingClientRect()
    this.goal = {
      x: x - rect.left - this.clientLeft + this.scrollLeft,
      y: y - rect.top - this.clientTop + this.scrollTop,
      w,
      h,
      r,
      angle,
      fill: box ? (down ? 0.76 : 0) : 1,
      scale: down && !box ? 0.86 : 1,
    }
    this.label = label
    this.dot = size === 15 && !box
    if (this.layer.textContent !== (label || ''))
      this.layer.textContent = label || ''
    this.layer.style.mixBlendMode = label ? 'normal' : 'difference'
    this.layer.hidden = false
    this.run()
  }
  draw() {
    const g = {}
    for (const [key, value] of Object.entries(this.goal))
      g[key] = this.spring(key, value, key === 'x' || key === 'y' ? (this.label ? 34 : 54) : 29)
    const { x, y, w, h, r, angle, fill, scale } = g
    const vx = this.values.x.v,
      vy = this.values.y.v
    const lean = this.spring('lean', this.label ? 15 * Math.tanh(vx / 1100) : 0, 30)
    const stretch = this.dot ? Math.min(0.85, Math.hypot(vx, vy) / 2400) : 0
    const a = Math.atan2(vy, vx)
    Object.assign(this.layer.style, {
      width: w + 'px',
      height: h + 'px',
      borderRadius: r + 'px',
      border: '2px solid white',
      background: this.label ? 'var(--pointer-label-bg, white)' : 'rgba(255,255,255,' + fill + ')',
      transform: `translate3d(${x - w / 2}px,${y - h / 2}px,0) rotate(${angle + lean}deg) scale(${scale}) rotate(${a}rad) scale(${1 + stretch},${1 - stretch * 0.35}) rotate(${-a}rad)`,
    })
  }
}
