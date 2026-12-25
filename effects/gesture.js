export const Motion = Base => class extends Base {
  connectedCallback() {
    super.connectedCallback()
    this.visible = this.active = false
    this.values = {}
    this.events = new AbortController()
    this.media = matchMedia('(prefers-reduced-motion: reduce)')
    this.on(this.media, 'change', () => this.refresh())
    this.on(document, 'visibilitychange', () => this.refresh())
    const {signal} = this.events
    this.io = new IntersectionObserver(([e]) => {
      if (signal.aborted) return
      this.visible = e.isIntersecting
      this.refresh()
    })
    this.io.observe(this)
    let resize
    this.ro = new ResizeObserver(() => {
      cancelAnimationFrame(resize)
      resize = requestAnimationFrame(() => {
        if (!signal.aborted) this.refresh(true)
      })
    })
    signal.addEventListener('abort', () => cancelAnimationFrame(resize))
    this.ro.observe(this)
    this.restores = []
    this.setup()
    this.refresh(true)
  }
  preserve(el, ...keys) {
    const empty = !el.hasAttribute('style')
    const saved = keys.map(key => [key, el.style.getPropertyValue(key), el.style.getPropertyPriority(key)])
    this.restores.push(() => {
      for (const [key, value, priority] of saved) el.style.setProperty(key, value, priority)
      // Reading the attribute first makes Chrome really remove an empty one.
      if (empty && !el.getAttribute('style')) el.removeAttribute('style')
    })
  }
  on(target, event, fn, opts = {}) {
    target.addEventListener(event, fn, { ...opts, signal: this.events.signal })
  }
  refresh(size = false) {
    if (!this.isConnected || this.events.signal.aborted) return
    this.active = this.visible && !document.hidden && !this.media.matches
    if (!this.active) {
      this.stop()
      this.reset?.()
      this.pause?.()
    }
    if (size || this.still !== this.media.matches) {
      this.still = this.media.matches
      this.layout?.()
    }
    if (this.tick) this.run()
  }
  stop() {
    cancelAnimationFrame(this.frame)
    this.frame = this.timestamp = 0
    this.values = {}
  }
  spring(key, target, k = 25, damping = 0.81, start = target) {
    const s = (this.values[key] ??= { x: start, v: 0 })
    const steps = Math.ceil(this.dt * 180),
      h = this.dt / steps
    for (let i = 0; i < steps; i++) {
      s.v += ((target - s.x) * k * k - 2 * damping * k * s.v) * h
      s.x += s.v * h
    }
    if (Math.abs(target - s.x) + Math.abs(s.v) / k < 0.002) {
      s.x = target
      s.v = 0
    } else this.more = true
    return s.x
  }
  advance(dt) {
    this.dt = dt
    this.more = false
    this.draw()
    return this.more
  }
  run = () => {
    if (this.active && !this.frame)
      this.frame = requestAnimationFrame((t) => {
        this.frame = 0
        const elapsed = this.timestamp ? (t - this.timestamp) / 1000 : this.tick ? 1 / 60 : .006
        const dt = this.tick ? Math.min(.033, elapsed) : Math.max(.001, Math.min(.04, elapsed))
        this.timestamp = t
        if (this.tick ? this.tick(dt) : this.advance(dt)) this.run()
        else this.timestamp = 0
      })
  }
  disconnectedCallback() {
    this.active = this.visible = false
    cancelAnimationFrame(this.frame)
    this.frame = this.timestamp = 0
    this.io.disconnect()
    this.ro.disconnect()
    this.events.abort()
    this.pause?.()
    this.reset?.()
    this.layer?.remove()
    this.clean?.()
    for (const restore of this.restores) restore()
    this.restores = []
    super.disconnectedCallback()
  }
}
