import { motion } from '../motion.js'
import { words } from '../letters.js'
export function connectAssemble(host) {
  const root = host.shadowRoot
  return motion(
    host,
    {
      attributes: true,
      attributeFilter: ['from', 'stagger', 'duration'],
      childList: true,
      subtree: true,
      characterData: true,
    },
    ({ signal, attr, num, wake, reduced }) => {
      const view = root.lastElementChild,
        read = root.querySelector('#read')
      let letters, elapsed, duration

      let mode, gap
      const setup = () => {
        mode = ['scatter', 'fold', 'focus'].includes(attr('from')) ? attr('from') : 'rise'
        duration = num('duration', 750, 1)
        gap = num('stagger', 50)
        letters = words(view, read, host.textContent.trim())
        for (const { box } of letters)
          box.style.clipPath = mode === 'rise' ? 'inset(-.3em -.3em -.1em)' : 'none'
        elapsed = reduced() ? Infinity : 0
        draw(0)
        wake()
      }
      function finish() {
        elapsed = Infinity
        draw(0)
      }
      function draw(dt) {
        elapsed += dt
        letters.forEach(({ glyph, rand }, i) => {
          const k = Math.pow(1 - Math.max(0, Math.min(1, (elapsed - gap * i) / duration)), 3)
          glyph.style.opacity = 1 - k
          glyph.style.transform = !k
            ? 'none'
            : mode === 'rise'
              ? 'translateY(' + 125 * k + '%)'
              : mode === 'fold'
                ? 'rotateX(' + 92 * k + 'deg)'
                : mode === 'scatter'
                  ? 'translate(' +
                    rand * k * 6 +
                    'em,' +
                    Math.sin(rand * 19) * k * 2 +
                    'em) rotate(' +
                    rand * k * 210 +
                    'deg)'
                  : 'none'
          glyph.style.filter = mode === 'focus' && k ? 'blur(' + k * 0.35 + 'em)' : 'none'
        })
        return elapsed < duration + gap * (letters.length - 1)
      }

      return { setup, draw, finish, play: setup }
    },
  )
}
