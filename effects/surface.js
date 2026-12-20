export function surface(host) {
  const canvas = host.shadowRoot.querySelector('canvas')
  function resize() {
    const ratio = Math.min(devicePixelRatio, 2)
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    canvas.width = Math.round(w * ratio)
    canvas.height = Math.round(h * ratio)
    return { w, h, ratio }
  }
  function point(e) {
    const rect = canvas.getBoundingClientRect()
    return [e.clientX - rect.left, e.clientY - rect.top]
  }
  return { canvas, resize, point }
}
