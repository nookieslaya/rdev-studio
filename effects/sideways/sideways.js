import { layout, clamp } from '../layout.js'

export function connectSideways(host) {
  const root = host.shadowRoot || host.attachShadow({ mode: 'open' })
  root.innerHTML = '<div tabindex="0"><div><slot></slot></div></div>'
  const box = root.firstChild,
    row = box.firstChild
  box.setAttribute('role', 'region')
  box.setAttribute('aria-label', host.getAttribute('aria-label') || 'Panels')
  row.style.cssText = 'display:flex;width:max-content;align-items:center'
  return layout(host, ['breakpoint'], ({ num, resize, set, listen, scroll, still, top, height }) => {
    let distance, pin, dir
    resize.observe(row)
    function draw() {
      row.style.transform = pin ? 'translateX(' + dir * Math.max(-distance, Math.min(0, top(host))) + 'px)' : ''
    }
    listen(host, 'focusin', (e) => {
      const panel = [...host.children].find((p) => p.contains(e.target))
      if (!pin || !panel) return
      const r = panel.getBoundingClientRect(),
        b = row.getBoundingClientRect()
      const x = (dir === 1 ? r.left - b.left : b.right - r.right) + (r.width - host.clientWidth) / 2
      scroll(top(host) + clamp(x / distance) * distance)
      draw()
    })
    return {
      draw,
      clean() {
        row.style.transform = ''
        box.style.cssText = 'overflow:auto;scroll-snap-type:x mandatory'
      },
      size() {
        dir = getComputedStyle(host).direction === 'rtl' ? -1 : 1
        distance = row.offsetWidth - host.clientWidth
        pin =
          distance > 0 &&
          !still.matches &&
          innerWidth >= num('breakpoint', 800, 480, 1600) &&
          row.offsetHeight <= height()
        if (pin) box.scrollLeft = 0
        set(host, 'pinned', pin ? '' : null)
        set(host, '$--sideways-height', height() + distance + 'px')
        box.style.cssText = pin
          ? 'position:sticky;top:0;display:grid;grid-template-columns:minmax(0,1fr);align-items:center;overflow:clip;height:' +
            height() +
            'px'
          : 'overflow:auto;scroll-snap-type:x mandatory'
        draw()
      },
    }
  })
}
