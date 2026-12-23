export function connectBreadcrumbs(host) {
  const list = host.querySelector('ol')
  if (!list) return
  const more = document.createElement('li'), button = document.createElement('button')
  more.dataset.more = ''
  button.type = 'button'
  button.textContent = '…'
  more.append(button)
  let width, frame, open = false

  function fit() {
    changes.disconnect()
    const steps = [...list.children].filter(item => item !== more)
    if (more.previousSibling !== steps[0]) steps[0]?.after(more)
    host.removeAttribute('data-short')
    host.toggleAttribute('data-measure', true)
    const long = () => list.scrollWidth > list.clientWidth + 1
    let middle = []
    const tuck = from => {
      middle = steps.slice(1, from)
      steps.forEach(item => item.toggleAttribute('data-tucked', middle.includes(item)))
      host.toggleAttribute('data-short', middle.length > 0)
    }
    // The step above this page stays as long as there is room for it.
    if (long() && !open) {
      tuck(-2)
      if (long()) tuck(-1)
    }
    host.removeAttribute('data-measure')
    button.setAttribute('aria-label', (host.getAttribute('more-label') || 'Show {count} more').replace('{count}', middle.length))
    watch()
  }
  const size = new ResizeObserver(([{contentRect}]) => {
    if (contentRect.width === width) return
    width = contentRect.width
    // A new height inside the observer itself would be reported as an error.
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(fit)
  })
  const changes = new MutationObserver(fit)
  const watch = () => {
    changes.observe(list, {childList:true, subtree:true, characterData:true})
    changes.observe(host, {attributeFilter:['more-label', 'style']})
  }
  button.onclick = () => {
    const next = list.querySelector('[data-tucked] a')
    open = true
    fit()
    next?.focus()
  }
  size.observe(host)
  fit()
  return () => {
    size.disconnect()
    cancelAnimationFrame(frame)
    changes.disconnect()
    more.remove()
    host.removeAttribute('data-short')
    for (const item of list.children) item.removeAttribute('data-tucked')
  }
}
