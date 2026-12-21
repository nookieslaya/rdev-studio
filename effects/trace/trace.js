export function setup({ b, listen, cleanup, point, add }) {
  let layer = add('trace-line')
  layer.innerHTML =
    '<svg aria-hidden="true"><rect pathLength="1" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
  let rect = layer.firstChild.firstChild,
    inside = false
  function layout() {
    let w = b.clientWidth,
      h = b.clientHeight,
      r = getComputedStyle(b).borderTopLeftRadius
    rect.setAttribute('x', 1)
    rect.setAttribute('y', 1)
    rect.setAttribute('width', Math.max(0, w - 2))
    rect.setAttribute('height', Math.max(0, h - 2))
    rect.setAttribute(
      'rx',
      Math.max(
        0,
        Math.min(w / 2, h / 2, r.includes('%') ? h / 2 : parseFloat(r)) - 1,
      ),
    )
  }
  let observer = new ResizeObserver(layout)
  observer.observe(b)
  cleanup(() => observer.disconnect())
  function draw() {
    rect.style.strokeDasharray =
      inside || b.matches(':focus-visible') ? '1 1' : '0 1'
  }
  listen('pointerenter', (e) => {
    inside = true
    layout()
    let [x, y] = point(e),
      best = Infinity,
      length = rect.getTotalLength()
    for (let i = 0; i < 80; i++) {
      let p = rect.getPointAtLength((length * i) / 80),
        d = Math.hypot(p.x - x * b.clientWidth, p.y - y * b.clientHeight)
      if (d < best) {
        best = d
        rect.style.strokeDashoffset = -i / 80
      }
    }
    draw()
  })
  for (let t of ['pointerleave', 'pointercancel'])
    listen(t, () => {
      inside = false
      draw()
    })
  listen('focus', draw)
  listen('blur', draw)
}
