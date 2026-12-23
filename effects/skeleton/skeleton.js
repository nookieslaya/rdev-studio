const still = matchMedia('(prefers-reduced-motion: reduce)')

export function connectSkeleton(host) {
  const status = document.createElement('span')
  status.setAttribute('role', 'status')
  host.append(status)
  const hidden = new Set()
  let was = false, timer
  const free = () => { for (const node of hidden) { node.inert = false; node.removeAttribute('aria-hidden') } hidden.clear() }
  function sync() {
    const loading = host.hasAttribute('loading')
    if (loading) {
      for (const node of host.children) if (node !== status && !node.inert && !node.hasAttribute('aria-hidden')) {
        node.inert = true
        node.setAttribute('aria-hidden', 'true')
        hidden.add(node)
      }
      host.setAttribute('aria-busy', 'true')
    } else if (was) {
      free()
      host.removeAttribute('aria-busy')
      if (!still.matches) [...host.children].filter(node => node !== status).forEach((node, i) =>
        node.animate({clipPath:['inset(0 0 100%)', 'inset(0)']}, {duration:380, delay:Math.min(i, 8) * 45, easing:'cubic-bezier(.2,.9,.25,1)', fill:'backwards'}))
    }
    if (loading !== was) {
      // A live region speaks only about text that changes later than the region itself appears.
      clearTimeout(timer)
      timer = setTimeout(() => { status.textContent = loading ? host.getAttribute('label') || 'Loading' : host.getAttribute('done-label') || '' }, 60)
    }
    was = loading
  }
  const changes = new MutationObserver(sync)
  changes.observe(host, {attributeFilter:['loading'], childList:true})
  const view = new IntersectionObserver(([entry]) => host.toggleAttribute('data-moves', entry.isIntersecting))
  view.observe(host)
  sync()
  return () => {
    changes.disconnect()
    view.disconnect()
    clearTimeout(timer)
    free()
    status.remove()
    host.removeAttribute('aria-busy')
    host.removeAttribute('data-moves')
  }
}
