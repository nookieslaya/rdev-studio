import { motion } from '../motion.js'
export function connectStack(host) {
  const root = host.shadowRoot
  return motion(
    host,
    { attributes: true, attributeFilter: ['spread', 'rotation', 'label', 'status'], childList: true },
    ({ signal, attr, num, wake, reduced }) => {
      let cards = [],
        spread,
        rotation,
        drag,
        x = 0,
        y = 0,
        startX,
        startY,
        phase = '',
        time,
        dir,
        queue = [],
        skip = false
      const saved = new Map()
      const restore = () => {
        for (const [card, [transform, z]] of saved) {
          card.style.transform = transform
          card.style.zIndex = z
        }
        saved.clear()
      }
      signal.addEventListener('abort', restore)
      function announce() {
        const card = cards[0]
        const values = {
          index: Array.from(host.children).indexOf(card) + 1,
          count: cards.length,
          name: card?.textContent.trim() || card?.getAttribute('alt') || card?.querySelector('img')?.alt || '',
        }

        root.lastElementChild.textContent = card
          ? (attr('status') || 'Card {index} of {count}. {name}').replace(
              /\{(index|count|name)\}/g,
              (_, key) => values[key],
            )
          : ''
      }
      const setup = () => {
        restore()
        root.querySelector('button').setAttribute('aria-label', attr('label') || 'Next card')
        cards = Array.from(host.children)
        for (const c of cards) saved.set(c, [c.style.transform, c.style.zIndex])
        spread = num('spread', 16, 0, 50)
        rotation = num('rotation', 7, 0, 45)
        phase = ''
        queue = []
        drag = null
        x = y = 0
        announce()
        paint()
      }
      const width = () => host.clientWidth
      function paint() {
        cards.forEach((card, i) => {
          const side = i % 2 ? 1 : -1
          const dx = i ? side * spread * Math.sqrt(i) : x
          const dy = i ? -spread * i * 0.55 : y
          const angle = i ? side * rotation * Math.ceil(i / 2) : (x / Math.max(width(), 1)) * 17
          card.style.zIndex = cards.length - i
          card.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + angle + 'deg)'
        })
      }
      const resize = paint
      function advance() {
        cards.push(cards.shift())
        announce()
      }
      function finish() {
        if (phase === 'out') advance()
        for (const d of queue) advance()
        queue = []
        phase = ''
        drag = null
        x = y = 0
        paint()
      }
      function launch(d) {
        if (cards.length < 2) return
        if (phase) {
          queue.push(d)
          return
        }
        dir = d
        startX = x
        startY = y
        time = 0
        phase = d ? 'out' : 'spring'
        if (reduced()) finish()
        else wake()
      }
      function draw(dt) {
        if (!phase) return
        time += dt
        const t = Math.min(1, time / (phase === 'out' ? 270 : 350))
        if (phase === 'out') {
          x = startX + (dir * width() * 1.42 - startX) * (1 - (1 - t) ** 2)
          y = startY * (1 - t) - width() * 0.32 * Math.sin(t * 2.35)
          if (t === 1) {
            advance()
            phase = 'return'
            time = 0
            startX = x
            startY = y
            x = y = 0
          }
        } else if (phase === 'spring') {
          const k = (1 - t) ** 3 * Math.cos(t * 7)
          x = startX * k
          y = startY * k
        }
        paint()
        if (phase === 'return') {
          const k = (1 - time / 350) ** 3
          const last = cards.at(-1)
          last.style.transform += ' translate(' + startX * k + 'px,' + startY * k + 'px)'
        }
        if (time >= 350) {
          phase = ''
          x = y = 0
          paint()
          if (queue.length) launch(queue.shift())
        }
        return phase
      }
      host.addEventListener(
        'pointerdown',
        (e) => {
          skip = false
          if (phase || reduced() || e.button || !e.isPrimary || cards.length < 2) return
          root.querySelector('button').setPointerCapture(e.pointerId)
          drag = e
        },
        { signal },
      )
      host.addEventListener(
        'pointermove',
        (e) => {
          if (drag?.pointerId !== e.pointerId) return
          x = e.clientX - drag.clientX
          y = (e.clientY - drag.clientY) * 0.45
          if (Math.abs(x) > 5) skip = true
          paint()
        },
        { signal },
      )
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
        host.addEventListener(
          type,
          (e) => {
            if (drag?.pointerId !== e.pointerId) return
            drag = null
            if (skip || type !== 'pointerup')
              launch(type === 'pointerup' && Math.abs(x) > width() * 0.23 ? Math.sign(x) : 0)
            else {
              x = y = 0
              paint()
            }
          },
          { signal },
        )
      host.addEventListener(
        'click',
        (e) => {
          if (!skip || !e.detail) launch(1)
          skip = false
        },
        { signal },
      )
      host.addEventListener(
        'keydown',
        (e) => {
          if (['Enter', ' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
            e.preventDefault()
            if (!drag) launch(['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 1)
          }
        },
        { signal },
      )

      return { setup, draw, finish, resize }
    },
  )
}
