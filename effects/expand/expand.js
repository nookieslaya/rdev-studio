import { layout, clamp } from '../layout.js'

export function connectExpand(host) {
  return layout(host, ['radius'], ({ set, num, resize, top, height, still }) => {
    const stage = host.firstElementChild
    const media = stage?.querySelector('img,video')
    if (!media) return
    const words = stage.querySelectorAll(':scope > :is(h1,h2,[role=heading]) > span')
    const copy = stage.querySelector('article,[data-copy]')
    if (copy) resize.observe(copy)
    return {
      size() {
        const pin = !still.matches && height() > 0 && (!copy || copy.offsetHeight <= height())
        set(host, 'data-expand', pin ? '' : null)
        set(host, '$--expand-height', height() + 'px')
        if (!pin) {
          set(media, '$clip-path', '')
          words.forEach((s) => set(s, '$transform', ''))
          set(copy, '$opacity', '')
          set(copy, 'inert', null)
        }
      },
      draw() {
        if (!host.hasAttribute('data-expand')) return
        const t = clamp(-top(host) / Math.max(1, host.offsetHeight - stage.offsetHeight))
        const k = 1 - clamp(t * 1.45)
        const { clientWidth: w, clientHeight: h } = stage
        const phone = w <= 700,
          width = Math.min(0.68 * w, 0.4 * h)
        const x = phone ? 50 - (50 * width) / w : 41,
          y = phone ? 50 - (62.5 * width) / h : 32
        set(
          media,
          '$clip-path',
          'inset(' + y * k + '% ' + x * k + '% round ' + num('radius', 32, 0, 200) * k + 'px)',
        )
        const dir = getComputedStyle(host).direction === 'rtl' ? -1 : 1
        words.forEach((s, i) =>
          set(
            s,
            '$transform',
            (phone ? 'translateY(' : 'translateX(') + (i ? 1 : -1) * 0.6 * (1 - k) * (phone ? h : w * dir) + 'px)',
          ),
        )
        set(copy, '$opacity', clamp((t - 0.68) * 5))
        set(copy, 'inert', t < 0.88 ? '' : null)
      },
    }
  })
}
