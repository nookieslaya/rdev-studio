export function setup(host, on, reduced, setting) {
  const existing = host.querySelector('[role=status]')
  const live = existing || document.createElement('div')
  // role=status is atomic by default; each new message must be read alone.
  const saved = ['aria-live', 'aria-atomic'].map(name => [name, live.getAttribute(name)])
  live.setAttribute('role', 'status')
  live.setAttribute('aria-live', 'polite')
  live.setAttribute('aria-atomic', 'false')
  if (!existing) host.append(live)
  const items = new Set()
  let visible = true
  const sync = () => {
    host.toggleAttribute('data-running', visible && !document.hidden && !reduced.matches)
    items.forEach(item => item.sync())
  }
  const view = new IntersectionObserver(entries => {
    const next = entries.at(-1).isIntersecting
    if (visible !== next) {
      visible = next
      sync()
    }
  })
  view.observe(host)
  sync()
  on(document, 'visibilitychange', sync)
  on(reduced, 'change', sync)

  function arrange() {
    let depth = items.size
    for (const { card } of items) card.style.setProperty('--depth', --depth)
    host.toggleAttribute('data-stack', items.size > 1)
  }
  host.show = (message, label, action) => {
    const card = document.createElement('div')
    const notice = document.createElement('span')
    notice.textContent = message
    live.append(notice)
    card.append(document.createTextNode(message))
    const origin = document.activeElement
    let remaining = setting('duration', 6000, 1500, 60000)
    let timer, start, hover, drag, motion
    let leaving = false, offset = 0
    function dismiss() {
      if (leaving) return
      leaving = true
      clearTimeout(timer)
      motion?.cancel()
      if (!visible || document.hidden || reduced.matches) return remove()
      const end = offset ? Math.sign(offset) * (Math.abs(offset) + 145) : 42
      motion = card.animate([
        { transform: 'translateX(' + offset + 'px)' },
        { transform: 'translateX(' + end + 'px) scale(.91)', opacity: 0 }
      ], { duration: 210, easing: 'ease-in', fill: 'forwards' })
      motion.onfinish = remove
    }
    function remove() {
      const focused = card.contains(document.activeElement)
      clearTimeout(timer)
      motion?.cancel()
      items.delete(item)
      arrange()
      card.remove()
      notice.remove()
      if (focused) (host.querySelector('button') || origin)?.focus()
    }
    function button(text, fn) {
      const wrap = document.createElement('rdev-press-button')
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = text
      b.onclick = () => { if (!leaving) fn() }
      wrap.append(b)
      card.append(wrap)
    }
    if (label && typeof action === 'function') button(label, () => { dismiss(); action() })
    button('Close', dismiss)
    function sync() {
      if (leaving) {
        if (!visible || document.hidden || reduced.matches) remove()
        return
      }
      if (!visible || document.hidden || reduced.matches) motion?.cancel()
      if (timer) {
        clearTimeout(timer)
        timer = null
        remaining -= performance.now() - start
      }
      if (!items.has(item) || hover || drag || document.hidden || card.matches(':focus-within')) return
      start = performance.now()
      timer = setTimeout(dismiss, remaining)
    }
    const item = { sync, remove, card }
    card.onpointerenter = e => { hover = e.pointerType !== 'touch'; sync() }
    card.onpointerleave = () => { hover = false; sync() }
    card.onfocusin = sync
    card.onfocusout = () => queueMicrotask(sync)
    card.onpointerdown = e => {
      if (leaving || e.target !== card || e.button || !e.isPrimary) return
      motion?.cancel()
      drag = e
      card.setPointerCapture(e.pointerId)
      sync()
    }
    card.onpointermove = e => {
      if (leaving || e.pointerId !== drag?.pointerId) return
      offset = e.clientX - drag.clientX
      card.style.transform = 'translateX(' + offset + 'px)'
    }
    card.onpointerup = e => {
      card.onpointermove(e)
      if (Math.abs(offset) > 60) dismiss()
    }
    card.onlostpointercapture = () => {
      drag = null
      if (leaving) return
      if (offset && visible && !document.hidden && !reduced.matches)
        motion = card.animate([{ transform: card.style.transform }, { transform: 'none' }], 160)
      card.style.transform = ''
      offset = 0
      sync()
    }
    items.add(item)
    arrange()
    host.append(card)
    if (visible && !document.hidden && !reduced.matches)
      motion = card.animate([
        { transform:'translateY(-9px) scale(.94)', opacity:.94 },
        { transform:'scale(1.015)', offset:.65 },
        { transform:'none' }
      ], { duration:290, easing:'ease-out' })
    sync()
  }
  return () => {
    view.disconnect()
    items.forEach(item => item.remove())
    if (!existing) live.remove()
    else for (const [name, value] of saved)
      value == null ? live.removeAttribute(name) : live.setAttribute(name, value)
    host.removeAttribute('data-running')
    host.removeAttribute('data-stack')
    delete host.show
  }
}
