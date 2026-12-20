import { motion } from '../motion.js'
import { make, split } from '../letters.js'

export function connectRotor(host) {
  let advance
  const effect = motion(
    host,
    { attributes: true, childList: true, subtree: true, characterData: true },
    ({ later, num, attr, wake, reduced, signal }) => {
      const root = host.shadowRoot,
        [a, b] = root.querySelectorAll('i'),
        view = a.parentNode
      let list,
        index,
        elapsed,
        active,
        hover = false
      const observer = new ResizeObserver(wake)
      observer.observe(a)
      observer.observe(b)
      signal.addEventListener('abort', () => observer.disconnect())
      function fill(el, text) {
        el.replaceChildren()
        for (const c of split(text)) make(el, 'b', c)
      }
      function rest() {
        active = false
        elapsed = 0
        fill(a, list[index] || '')
        b.replaceChildren()
        view.style.width = 'auto'
      }
      function setup() {
        list = (
          host.children.length
            ? Array.from(host.children, (n) => n.textContent)
            : host.textContent.split('\n')
        )
          .map((s) => s.trim())
          .filter(Boolean)
        root.querySelector('span').textContent = list[0] || ''
        index = 0
        rest()
      }
      advance = () => {
        if (active || list.length < 2) return
        later()
        index = (index + 1) % list.length
        if (reduced()) return rest()
        fill(b, list[index])
        active = true
        elapsed = 0
        paint()
        wake()
      }
      function paint() {
        const duration = num('duration', 550, 1),
          delay = num('stagger', 26)
        const total = duration + delay * (Math.max(a.children.length, b.children.length) - 1)
        if (elapsed >= total) return rest()
        const ease = (x) => x * x * (3 - 2 * x)
        const w = a.getBoundingClientRect().width
        const next = b.getBoundingClientRect().width
        const lead = next !== w ? 0.32 : 0
        const phase = elapsed / total
        const progress = lead ? Math.max(0, Math.min(1, (phase - (next < w ? 1 - lead : 0)) / lead)) : phase
        view.style.width = w + (next - w) * ease(progress) + 'px'
        const mode = attr('effect')
        for (const row of [a, b])
          Array.from(row.children).forEach((letter, i) => {
            const shifted = row === b ? next > w : next < w
            const time = shifted ? (elapsed - total * lead * (row === b ? 1 : 0)) / (1 - lead) : elapsed
            const t = ease(Math.max(0, Math.min(1, (time - delay * i) / duration))) - (row === b ? 1 : 0)
            letter.style.opacity = 1 - Math.abs(t)
            letter.style.transform =
              mode === 'blur'
                ? 'scale(' + (1 + t * 0.18) + ')'
                : mode === 'slide'
                  ? 'translateY(' + -t * 75 + '%)'
                  : 'perspective(6em) translateY(' +
                    -t * (mode === 'flip' ? 0 : 60) +
                    '%) rotateX(' +
                    t * 100 +
                    'deg)'
            letter.style.filter = mode === 'blur' ? 'blur(' + Math.abs(t) * 0.12 + 'em)' : ''
          })
      }
      host.addEventListener(
        'pointerenter',
        () => {
          hover = true
          later()
        },
        { signal },
      )
      host.addEventListener(
        'pointerleave',
        () => {
          hover = false
          wake()
        },
        { signal },
      )
      return {
        setup,
        finish: rest,
        play: () => advance(),
        draw(dt) {
          if (reduced() || list.length < 2) return
          if (active) {
            elapsed += dt
            paint()
          }
          if (!active && !hover) later(num('interval', 2400, 1), advance)
          return active
        },
      }
    },
  )
  return { ...effect, next: () => advance() }
}
