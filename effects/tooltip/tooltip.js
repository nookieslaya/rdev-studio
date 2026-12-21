export function setup(host, on, reduced, setting) {
  const trigger = host.querySelector('button,a')
  const tip = host.querySelector('[role=tooltip]')
  if (!trigger || !tip?.id) return
  const hidden = tip.hidden
  const {left, top} = tip.style
  tip.hidden = true
  const previous = trigger.getAttribute('aria-describedby')
  trigger.setAttribute('aria-describedby', [...new Set([...(previous?.split(/\s+/) || []), tip.id])].join(' '))
  let timer, grace, hover, focus, over, active
  function hide() {
    clearTimeout(timer)
    clearTimeout(grace)
    active?.abort()
    tip.hidden = true
  }
  function place() {
    const r = trigger.getBoundingClientRect()
    const { offsetWidth: w, offsetHeight: h } = tip
    tip.style.left = Math.max(6, Math.min(innerWidth-w-6, r.left+(r.width-w)/2)) + 'px'
    tip.style.top = Math.max(6, Math.min(innerHeight-h-6, r.top > h+10 ? r.top-h-8 : r.bottom+8)) + 'px'
  }
  function update() {
    if (!hover && !focus && !over) {
      // A short grace period lets the pointer cross the gap to the tooltip.
      if (tip.hidden) return hide()
      clearTimeout(grace)
      grace = setTimeout(hide, 120)
      return
    }
    clearTimeout(grace)
    if (!tip.hidden) return
    clearTimeout(timer)
    active?.abort()
    active = new AbortController()
    const options = { signal: active.signal, capture: true }
    window.addEventListener('keydown', e => { if (e.key === 'Escape') hide() }, options)
    window.addEventListener('resize', hide, options)
    // Window blur only: a capturing listener would also catch blur of any element.
    window.addEventListener('blur', hide, { signal: active.signal })
    timer = setTimeout(() => {
      tip.hidden = false
      place()
      // Focus can scroll the trigger into view, so scrolling hides only a shown tooltip.
      window.addEventListener('scroll', hide, options)
    }, setting('delay', 360, 0, 2000))
  }
  on(document, 'visibilitychange', hide)
  on(trigger, 'pointerenter', e => { hover = e.pointerType !== 'touch'; update() })
  on(trigger, 'pointerleave', () => { hover = false; update() })
  // Focus from a press is not keyboard focus; :focus-visible differs between engines.
  let pressed
  on(trigger, 'pointerdown', () => { pressed = true })
  for (const type of ['pointerup', 'pointercancel', 'keydown'])
    on(type === 'keydown' ? document : trigger, type, () => { pressed = false }, { capture: true })
  on(tip, 'pointerenter', e => { over = e.pointerType !== 'touch'; update() })
  on(tip, 'pointerleave', () => { over = false; update() })
  on(trigger, 'focus', () => { focus = !pressed; pressed = false; update() })
  on(trigger, 'blur', () => { focus = false; update() })
  return () => {
    hide()
    tip.hidden = hidden
    Object.assign(tip.style, {left, top})
    if (previous == null) trigger.removeAttribute('aria-describedby')
    else trigger.setAttribute('aria-describedby', previous)
  }
}
