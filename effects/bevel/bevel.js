export function connectBevel(host, surface) {
  const events = new AbortController()
  const options = {signal:events.signal}
  const copy = surface.querySelector('.copy')
  function syncImage() {
    const image = host.querySelector('img')
    const source = image?.currentSrc || image?.src
    if (!source) { copy.removeAttribute('src'); return }
    if (copy.src !== source) copy.src = source
    const style = getComputedStyle(image)
    copy.style.objectFit = style.objectFit
    copy.style.objectPosition = style.objectPosition
  }
  function aim(x, y, w, h) {
    const proximity = 1 - Math.min(1, Math.max(0, Math.min(x, w-x, y, h-y)) / 70)
    surface.style.setProperty('--x', x + 'px')
    surface.style.setProperty('--y', y + 'px')
    surface.style.setProperty('--dx', (x / w - .5) * 12 + 'px')
    surface.style.setProperty('--dy', (y / h - .5) * 12 + 'px')
    surface.style.setProperty('--shine', proximity)
  }
  function follow(event) {
    const r = surface.getBoundingClientRect()
    if (r.width && r.height) aim(event.clientX-r.left, event.clientY-r.top, r.width, r.height)
  }
  const hide = () => surface.style.setProperty('--shine', 0)
  for (const type of ['pointerenter','pointermove','pointerdown']) host.addEventListener(type, follow, options)
  for (const type of ['pointerleave','pointercancel','blur']) host.addEventListener(type, hide, options)
  host.addEventListener('pointerup', e => { if (e.pointerType === 'touch') hide() }, options)
  host.addEventListener('focus', () => {
    if (host.matches(':focus-visible')) aim(surface.clientWidth*.75, 2, surface.clientWidth, surface.clientHeight)
  }, options)
  host.addEventListener('load', syncImage, {...options,capture:true})
  surface.querySelector('slot').addEventListener('slotchange', syncImage, options)
  syncImage()
  return () => { events.abort(); hide() }
}
