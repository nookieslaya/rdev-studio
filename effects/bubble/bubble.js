import { motion } from '../motion.js'

export function connectBubble(host) {
  return motion(
    host,
    {
      attributes: true,
      childList: true,
      characterData: true,
      subtree: true,
      attributeFilter: ['aria-current', 'aria-pressed', 'value', 'style', 'class', 'goo', 'duration'],
    },
    ({ signal, wake, attr, num, reduced }) => {
      const [neck, head, tail, ...drops] = host.shadowRoot.querySelector('g').children
      let items,
        current,
        over,
        box,
        start,
        progress = 1,
        previousValue
      const ro = new ResizeObserver(wake)
      signal.addEventListener('abort', () => ro.disconnect())
      const value = (n) => n.getAttribute('value') ?? n.textContent.trim()
      const selected = (n) => n.matches('[aria-current]:not([aria-current=false]),[aria-pressed=true]')
      function select(n) {
        if (!n) return
        if (n !== current) {
          start = box
          progress = 0
          current = n
        }
        for (const el of items) {
          if (el.hasAttribute('aria-current') || el.tagName === 'A') {
            if (el !== n) el.removeAttribute('aria-current')
            else if (!selected(el)) el.setAttribute('aria-current', 'page')
          } else if (el.getAttribute('aria-pressed') !== String(el === n))
            el.setAttribute('aria-pressed', el === n)
        }
        previousValue = attr('value')
        wake()
      }
      function setup() {
        const old = items
        items = [...host.children]
        if (!old || items.length !== old.length || items.some((n, i) => old[i] !== n)) {
          ro.disconnect()
          items.forEach((n) => ro.observe(n))
        }
        head.parentNode.style.display = items.length ? '' : 'none'
        const match = items.find((n) => value(n) === attr('value'))
        select(
          (previousValue !== attr('value') && match) ||
            items.find((n) => n !== current && selected(n)) ||
            items.find(selected) ||
            match ||
            items[0],
        )
      }
      function on(type, fn) {
        host.addEventListener(
          type,
          (e) =>
            fn(
              items.find((n) => n.contains(e.target)),
              e,
            ),
          { signal },
        )
      }
      on('pointerover', (n) => {
        over = n
        wake()
      })
      on('pointerleave', () => {
        over = null
        wake()
      })
      on('click', (n) => {
        if (!n || current === n) return
        if (host.hasAttribute('value')) host.setAttribute('value', value(n))
        select(n)
        host.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { value: value(n), item: n } }))
      })
      on('keydown', (n, e) => {
        const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[e.key]
        if (d && n) {
          e.preventDefault()
          items[(items.indexOf(n) + items.length + d) % items.length].focus()
        }
      })
      const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t)
      function rect(el, [x, y, w, h]) {
        for (const [k, v] of Object.entries({ x: x - w / 2, y: y - h / 2, width: w, height: h, rx: h / 2 }))
          el.setAttribute(k, v)
      }
      return {
        setup,
        finish() {
          progress = 1
          box = null
        },
        draw(dt) {
          if (!items.length) return
          const bounds = host.getBoundingClientRect()
          function read(n) {
            const r = n.getBoundingClientRect()
            return [r.left - bounds.left + r.width / 2, r.top - bounds.top + r.height / 2, r.width, r.height]
          }
          const goal = read(current),
            goo = num('goo', 0.75, 0, 1)
          if (!reduced() && over && items.includes(over)) {
            const [x, y] = read(over),
              dx = x - goal[0],
              dy = y - goal[1],
              s = (goo * 11) / Math.max(20, Math.hypot(dx, dy))
            goal[0] += dx * s
            goal[1] += dy * s
            goal[2] += Math.abs(dx * s) * 2
            goal[3] += Math.abs(dy * s) * 2
          }
          if (!box || reduced()) {
            start = box = goal
            progress = 1
          }
          progress = Math.min(1, progress + dt / num('duration', 550, 1))
          const t = progress
          box = t === 1 ? mix(box, goal, 1 - Math.exp(-dt / 65)) : mix(start, goal, 1 - (1 - t) ** 3)
          const end = t === 1 && goal.every((v, i) => Math.abs(v - box[i]) < 0.1)
          if (end) box = goal
          rect(head, box)
          const trail = mix(start, box, t ** (1 + goo * 3))
          rect(tail, [...trail.slice(0, 2), trail[2] * (1 - t) * goo, trail[3] * (1 - t) * goo])
          const thickness = goo * box[3] * Math.max(0, 0.62 - t) * 0.88
          for (const [key, v] of Object.entries({
            x1: trail[0],
            y1: trail[1],
            x2: box[0],
            y2: box[1],
            'stroke-width': thickness,
          }))
            neck.setAttribute(key, v)
          drops.forEach((el, i) => {
            const [cx, cy] = mix(trail, box, 0.34 + i * 0.31)
            el.setAttribute('cx', cx)
            el.setAttribute('cy', cy)
            el.setAttribute('r', Math.sin(Math.PI * t) * goo * (14 - i * 4))
          })
          return !end
        },
      }
    },
  )
}
