import { layout } from '../layout.js'

export function connectCurtain(host) {
  return layout(host, ['offset'], ({ set, num, listen, scroll, height, top, still }) => {
    const [cover, base] = host.children
    if (!base) return
    let shift = 0
    function draw() {
      const rest = Math.max(0, height() - base.offsetHeight - num('offset', 0, 0, 300))
      shift = still.matches ? 0 : -Math.max(0, top(cover) + cover.offsetHeight - rest)
      set(base, '$transform', 'translateY(' + shift + 'px)')
    }
    listen(base, 'focusin', (e) => {
      const y = top(e.target) - shift + e.target.getBoundingClientRect().height
      scroll(Math.max(0, top(base) - shift, y - height() + 80))
      draw()
    })
    return { draw, finish: draw }
  })
}
