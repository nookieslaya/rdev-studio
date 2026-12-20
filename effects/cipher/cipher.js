import { motion } from '../motion.js'
import { words, make, split } from '../letters.js'
export function connectCipher(host) {
  const root = host.shadowRoot
  return motion(
    host,
    {
      attributes: true,
      attributeFilter: ['charset', 'duration'],
      childList: true,
      subtree: true,
      characterData: true,
    },
    ({ signal, attr, num, wake, reduced }) => {
      const view = root.lastElementChild,
        read = root.querySelector('#read')
      let letters, elapsed, duration

      let chars
      const setup = () => {
        const key = attr('charset')?.trim()
        chars = split(
          key === 'digits'
            ? '0123456789'
            : key === 'blocks'
              ? '▖▚▝▙▞█'
              : !key || key === 'letters'
                ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
                : key,
        )
        duration = num('duration', 1500, 1)
        letters = words(view, read, host.textContent.trim())
        elapsed = 0
        letters.forEach((v, i) => {
          v.out = make(v.box, 'em')
          v.end = reduced() ? 0 : (duration * (i + 1)) / letters.length
        })
        draw(0)
        wake()
      }
      function finish() {
        elapsed = Infinity
        draw(0)
        elapsed = 0
        letters.forEach((v) => (v.end = 0))
      }
      function draw(dt) {
        elapsed += dt
        let moving = false
        for (const v of letters) {
          const busy = elapsed < v.end
          if (busy && v.tick === Math.floor(elapsed / 55)) {
            moving = true
            continue
          }
          v.tick = busy ? Math.floor(elapsed / 55) : -1
          v.out.textContent = busy ? chars[Math.floor(Math.random() * chars.length)] : v.char
          v.out.style.color = busy ? 'var(--cipher-color,#9cc4ff)' : ''
          moving ||= busy
        }
        return moving
      }
      view.addEventListener(
        'pointermove',
        (e) => {
          if (reduced() || e.pointerType === 'touch') return
          for (const v of letters) {
            const r = v.box.getBoundingClientRect()
            const distance = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2)
            if (distance < r.height) v.end = Math.max(v.end, elapsed + 220 + distance * 3)
          }
          wake()
        },
        { signal },
      )
      view.addEventListener(
        'pointerup',
        (e) => {
          if (e.pointerType === 'touch') setup()
        },
        { signal },
      )

      return { setup, draw, finish, play: setup }
    },
  )
}
