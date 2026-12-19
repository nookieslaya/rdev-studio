export function connectPeel(host, surface) {
  const events = new AbortController()
  const options = {signal: events.signal}
  const back = surface.querySelector('slot[name=back]')
  let corner
  let touchOpen = false

  function close() {
    corner = null
    touchOpen = false
    surface.style.removeProperty('--rdev-peel-length')
  }

  function open(x, y, width, height, full = false) {
    if (!width || !height) return
    if (!corner) {
      corner = {right:x > width / 2, bottom:y > height / 2}
      surface.toggleAttribute('data-right', corner.right)
      surface.toggleAttribute('data-bottom', corner.bottom)
    }
    const dx = corner.right ? width - x : x
    const dy = corner.bottom ? height - y : y
    const progress = full ? 1 : Math.min(1, Math.max(0, (dx / width + dy / height - .12) / .92))
    const size = surface.hasAttribute('data-back')
      ? 18 + (width + height) * progress
      : Math.min(Math.min(width, height) * .75, 18 + Math.hypot(dx, dy) * .63)
    surface.style.setProperty('--rdev-peel-length', size + 'px')
  }

  function track(event, full = false) {
    const rect = surface.getBoundingClientRect()
    open(event.clientX - rect.left, event.clientY - rect.top, rect.width, rect.height, full)
  }

  function updateBack() {
    surface.toggleAttribute('data-back', back.assignedElements().length > 0)
    close()
  }
  updateBack()
  back.addEventListener('slotchange', updateBack, options)
  const hover = event => { if (event.pointerType !== 'touch') track(event) }
  host.addEventListener('pointerenter', hover, options)
  host.addEventListener('pointermove', hover, options)
  host.addEventListener('pointerup', event => {
    if (event.pointerType !== 'touch') return
    if (touchOpen) close()
    else { track(event, true); touchOpen = true }
  }, options)
  host.addEventListener('pointerleave', event => { if (event.pointerType !== 'touch') close() }, options)
  host.addEventListener('focusin', event => {
    if (!event.target.matches(':focus-visible')) return
    const {width, height} = surface.getBoundingClientRect()
    open(width * .6, height * .4, width, height, true)
  }, options)
  host.addEventListener('keydown', event => { if (event.key === 'Escape') close() }, options)
  host.addEventListener('focusout', event => { if (!host.contains(event.relatedTarget)) close() }, options)
  return () => { events.abort(); close() }
}
