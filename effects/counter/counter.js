import { motion } from '../motion.js'
import { make } from '../letters.js'
export function connectCounter(host) {
  const root = host.shadowRoot
  return motion(
    host,
    { attributes: true, attributeFilter: ['value', 'prefix', 'data-prefix', 'suffix', 'locale', 'duration', 'decimals'] },
    ({ signal, attr, num, wake, reduced }) => {
      const view = root.lastElementChild,
        read = root.querySelector('#read')
      let elapsed, duration, leading, extra

      let old = [],
        rolls = [],
        started = false
      const setup = () => {
        const digits = num('decimals', 0, 0, 20)
        const n = Number.isInteger(digits) ? digits : 0
        let locale = 'en'
        for (const lang of [attr('locale'), document.documentElement.lang]) {
          if (!lang) continue
          try {
            if (Intl.NumberFormat.supportedLocalesOf(lang).length) {
              locale = lang
              break
            }
          } catch {}
        }
        const format = new Intl.NumberFormat(locale, { minimumFractionDigits: n, maximumFractionDigits: n })
        const digitsFormat = new Intl.NumberFormat(locale)
        const symbols = Array.from({ length: 10 }, (_, i) => digitsFormat.format(i))
        const text =
          (attr('prefix') || attr('data-prefix') || '') + format.format(num('value', 0, -Infinity)) + (attr('suffix') || '')
        read.textContent = text
        view.replaceChildren()
        duration = num('duration', 1600, 1)
        elapsed = reduced() ? Infinity : 0
        rolls = []
        const next = []
        for (const c of Array.from(text).reverse()) if (symbols.includes(c)) next.push(symbols.indexOf(c))
        let j = next.length
        leading = null
        let parent = view
        const grow = old.length && j > old.length
        if (grow) {
          leading = make(view, 'span')
          leading.style.cssText = 'overflow:hidden;vertical-align:bottom'
          parent = leading
        }
        for (const c of text) {
          if (!symbols.includes(c)) {
            parent.append(c)
            continue
          }
          if (j === old.length) parent = view
          const end = next[--j],
            start = started ? (old[j] ?? 0) : 0
          const steps = 10 + ((end - start + 10) % 10)
          const reel = make(
            make(parent, 'i'),
            'b',
            Array.from({ length: steps + 1 }, (_, k) => symbols[(start + k) % 10]).join('\n'),
          )
          rolls.push({ reel, steps })
        }
        if (leading) extra = leading.getBoundingClientRect().width
        old = next
        draw(0)
        wake()
      }
      const replay = () => {
        old = []
        setup()
      }
      function finish() {
        elapsed = Infinity
        draw(0)
      }
      function draw(dt) {
        if (dt) started = true
        elapsed += dt
        if (leading) {
          const p = Math.min(1, (elapsed / duration) * 2)
          leading.style.width = p === 1 ? 'auto' : extra * p * p * (3 - 2 * p) + 'px'
        }
        rolls.forEach(({ reel, steps }, i) => {
          const p = Math.min(1, (elapsed / duration) * (1 + (0.35 * i) / rolls.length))
          reel.style.transform = 'translateY(' + -1.2 * steps * (1 - (1 - p) ** 4) + 'em)'
        })
        return elapsed < duration
      }

      return { setup, draw, finish, play: replay }
    },
  )
}
