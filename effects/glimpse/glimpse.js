import { Motion } from '../gesture.js'
export const Glimpse = Base => class extends Motion(Base) {
  setup() {
    this.rows = [...this.querySelectorAll('a,[role=link]')].filter((a) =>
      a.querySelector('img'),
    )
    const sheet = (this.layer = document.createElement('canvas'))
    sheet.width = 720
    sheet.height = 540
    sheet.className = 'glimpse-sheet'
    sheet.setAttribute('aria-hidden', 'true')
    this.append(sheet)
    this.buffer = document.createElement('canvas')
    this.buffer.width = 600
    this.buffer.height = 420
    const hide = () => {
      this.stop()
      this.reset()
    }
    for (const a of this.rows) {
      this.on(a.querySelector('img'), 'load', () => {
        if (!sheet.hidden) this.run()
      })
      const move = (e) => {
        if (e.pointerType === 'touch') return
        this.removeAttribute('data-touch')
        this.show(a, e.clientX, e.clientY)
      }
      this.on(a, 'pointerenter', move)
      this.on(a, 'pointermove', move)
      this.on(a, 'focusin', () => {
        if (a.matches(':focus-visible')) this.show(a)
      })
    }
    this.on(this, 'pointerdown', (e) => {
      if (e.pointerType === 'touch') {
        hide()
        this.setAttribute('data-touch', '')
      }
    })
    this.on(this, 'pointerleave', () => {
      if (!this.keys) hide()
    })
    this.on(this, 'focusout', () => {
      if (this.keys) hide()
    })
    this.on(window, 'blur', hide)
    for (const type of ['scroll', 'resize'])
      this.on(
        window,
        type,
        () => {
          if (this.keys) this.show(this.rows[this.index])
          else hide()
        },
        { capture: true },
      )
  }
  reset() {
    this.layer.hidden = true
    this.keys = false
  }
  disconnectedCallback() {
    super.disconnectedCallback()
    this.removeAttribute('data-touch')
  }
  show(row, x, y) {
    if (!this.active || !matchMedia('(hover:hover) and (pointer:fine)').matches)
      return
    if (this.layer.hidden) this.side = 0
    this.keys = x === undefined
    const b = row.getBoundingClientRect()
    const name = document.createRange()
    name.selectNodeContents(row.querySelector('span') || row)
    const bounds = this.getBoundingClientRect()
    const innerWidth = bounds.width, innerHeight = bounds.height
    const safe = name.getBoundingClientRect().right - bounds.left + 18
    const w = Math.min(480, innerWidth * 0.37, innerHeight * 0.72)
    this.layer.style.width = w + 'px'
    this.index = this.rows.indexOf(row)
    x = x == null ? safe - 24 : x - bounds.left
    y = (y ?? b.top + b.height / 2) - bounds.top
    const edge = innerWidth - w - 24
    const side = x > edge || (this.side === -1 && x > edge - 36) ? -1 : 1
    if (side !== this.side) delete this.values.x
    this.side = side
    this.x = side === 1 ? Math.max(safe, x + 24) : x - w - 24
    this.x = Math.min(innerWidth - w, this.x)
    this.y = Math.max(0, Math.min(innerHeight - w * 0.75, y - w * 0.375))
    // When the gap on the left is narrow, clear the whole active row.
    this.minX = Math.min(safe, this.x)
    if (this.x < safe) {
      this.y = (b.top - bounds.top > innerHeight / 2 ? b.top - w * 0.75 - 12 : b.bottom + 12) - bounds.top
      delete this.values.y
    } else if (this.values.x?.x < safe) delete this.values.x
    this.x = Math.max(0, this.x)
    this.y = Math.max(0, Math.min(innerHeight - w * .75, this.y))
    this.layer.hidden = false
    this.run()
  }
  draw() {
    const x = Math.max(this.minX, this.spring('x', this.x, 33)),
      y = this.spring('y', this.y, 33)
    const position = this.spring('row', this.index, 23, 0.94)
    const ctx = this.buffer.getContext('2d')
    ctx.fillStyle = '#ded9cc'
    ctx.fillRect(0, 0, 600, 420)
    for (let i = Math.floor(position); i <= Math.ceil(position); i++) {
      const img = this.rows[i]?.querySelector('img')
      if (!img?.naturalWidth) continue
      const scale = Math.max(600 / img.naturalWidth, 420 / img.naturalHeight)
      const w = 600 / scale,
        h = 420 / scale
      ctx.drawImage(
        img,
        (img.naturalWidth - w) / 2,
        (img.naturalHeight - h) / 2,
        w,
        h,
        0,
        Math.round((i - position) * 420),
        600,
        420,
      )
    }
    const dx = 106 * Math.tanh(this.values.x.v / 1350),
      dy = 94 * Math.tanh(this.values.y.v / 1250)
    const out = this.layer.getContext('2d')
    out.clearRect(0, 0, 720, 540)
    // Each strip shares its trailing edge with the next one.
    let left = 60 - dx / 2
    for (let i = 0; i < 600; i += 3) {
      const u = i / 300 - 1,
        v = u + 0.01
      const right = 63 + i - dx * (v * v - 0.5)
      out.drawImage(
        this.buffer,
        i,
        0,
        3,
        420,
        left,
        60 - dy * (u * u - 0.5) + dx * u * 0.11,
        right - left + 0.8,
        420,
      )
      left = right
    }
    this.layer.style.transform = `translate3d(${x}px,${y}px,0) rotate(${dx * 0.042}deg)`
  }
}
