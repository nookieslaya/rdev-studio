export function connectDrift(host) {
  const controller = new AbortController()
  const {signal} = controller
  const clamp = (v,a,b) => Math.min(b, Math.max(a,v))

  const area = host.closest('a, button') || host, photo = host.firstElementChild
  if (!photo) return
  const move = e => {
    const r = host.getBoundingClientRect(), side = v => clamp(v, 0, 1) - .5
    photo.style.setProperty('--drift-x', -side((e.clientX - r.left) / r.width)); photo.style.setProperty('--drift-y', -side((e.clientY - r.top) / r.height))
  }
  const on = e => { if (e.pointerType === 'mouse') { host.toggleAttribute('active', true); move(e) } }
  const off = () => { host.removeAttribute('active'); photo.style.removeProperty('--drift-x'); photo.style.removeProperty('--drift-y') }
  area.addEventListener('pointerenter', on, {signal}); area.addEventListener('pointerleave', e => e.pointerType === 'mouse' && off(), {signal})
  area.addEventListener('pointermove', e => e.pointerType === 'mouse' && host.hasAttribute('active') && move(e), {passive: true, signal})
  area.addEventListener('focus', () => area.matches(':focus-visible') && host.toggleAttribute('active', true), {signal}); area.addEventListener('blur', off, {signal})
  signal.onabort = off
  return () => controller.abort()
}
