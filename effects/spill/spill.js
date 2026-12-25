export function connectSpill(host) {
  const controller = new AbortController()
  const {signal} = controller

  const first = host.firstElementChild
  const target = first?.matches('rdev-button') ? first.firstElementChild : first
  if (!target) return
  const at = (e, fill) => {
    if (fill && target.matches(":disabled")) return
    const r = target.getBoundingClientRect(), x = e ? e.clientX - r.left : r.width / 2, y = e ? e.clientY - r.top : r.height / 2
    target.style.setProperty('--spill-x', x + 'px'); target.style.setProperty('--spill-y', y + 'px')
    const reach = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) + 4
    const transition = target.style.transition
    target.style.setProperty('transition', 'none', 'important')
    target.style.setProperty('--spill-r', fill ? '0px' : reach + 'px')
    target.offsetWidth
    target.style.transition = transition
    target.style.setProperty('--spill-r', fill ? reach + 'px' : '0px')
    target.toggleAttribute('data-spilled', fill)
  }
  const on = e => target.hasAttribute('data-spilled') || at(e, true), off = e => target.hasAttribute('data-spilled') && at(e, false)
  target.addEventListener('pointerenter', e => e.pointerType !== 'touch' && on(e), {signal}); target.addEventListener('pointerleave', off, {signal})
  target.addEventListener('pointercancel', off, {signal})
  target.addEventListener('focus', () => target.matches(':focus-visible') && on(), {signal})
  target.addEventListener('blur', () => off(), {signal})
  target.addEventListener('pointerdown', e => e.pointerType === 'touch' && on(e), {signal})
  target.addEventListener('pointerup', e => e.pointerType === 'touch' && off(e), {signal})
  const observer = new MutationObserver(() => {
    if (target.matches(':disabled')) off()
  })
  observer.observe(target,{attributes:true,attributeFilter:['disabled']})
  signal.onabort = () => {
    observer.disconnect()
    target.removeAttribute('data-spilled')
    for (const key of ['x','y','r']) target.style.removeProperty('--spill-' + key)
  }
  return () => controller.abort()
}
