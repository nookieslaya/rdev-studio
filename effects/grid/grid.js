// CSS alone cannot tell that only one column is left, and a wide item would then stick out.
export function connectGrid(host) {
  let width, frame
  function fit() {
    host.removeAttribute('data-spread')
    host.toggleAttribute('data-spread', getComputedStyle(host).gridTemplateColumns.split(' ').length > 1)
  }
  const size = new ResizeObserver(([{contentRect}]) => {
    if (contentRect.width === width) return
    width = contentRect.width
    // A new height inside the observer itself would be reported as an error.
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(fit)
  })
  size.observe(host)
  const changes = new MutationObserver(fit)
  changes.observe(host, {attributeFilter:['style', 'class'], childList:true})
  fit()
  return () => {
    size.disconnect()
    cancelAnimationFrame(frame)
    changes.disconnect()
    host.removeAttribute('data-spread')
  }
}
