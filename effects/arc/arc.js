import { motion } from '../motion.js'

export function connectArc(host) {
  return motion(
    host,
    { attributes: true, childList: true },
    ({ later, wake, num, attr, signal, reduced }) => {
      const root = host.shadowRoot
      let items = [],
        widths = [],
        points = [],
        cycle = 0,
        pos = 0,
        target = null,
        velocity = 0,
        drag,
        dirty = true,
        hover = false,
        moved = false,
        last
      const resize = () => {
        dirty = true
        wake()
      }
      const ro = new ResizeObserver(resize)
      const original = new Map()
      function restore(el, styles) {
        for (const [key, value, priority] of styles) el.style.setProperty(key, value, priority)
      }
      function clean() {
        ro.disconnect()
        for (const [el, styles] of original) restore(el, styles)
        original.clear()
      }
      signal.addEventListener('abort', clean)
      const wrap = (x) => x - cycle * Math.floor(x / cycle + 0.5)
      function nearest(x) {
        return points.reduce(
          (a, b) => (Math.abs(wrap(b - x)) < Math.abs(wrap(a - x)) ? b : a),
          points[0] ?? 0,
        )
      }
      function go(i) {
        if (!cycle || items.length < 2) return
        target = pos + wrap(points[(i + items.length) % items.length] - pos)
        velocity = 0
        wake()
      }
      const step = (d) => go(points.indexOf(nearest(target ?? pos)) + d)
      function on(type, fn) {
        host.addEventListener(type, fn, { signal })
      }
      on('dragstart', (e) => e.preventDefault())
      on('pointerenter', () => {
        hover = true
        later()
      })
      on('pointerleave', () => {
        hover = false
        wake()
      })
      on('focusout', () => {
        wake()
      })
      on('focusin', (e) => {
        later()
        const i = items.findIndex((n) => n.contains(e.target))
        if (i >= 0) go(i)
      })
      on('keydown', (e) => {
        if (['ArrowRight', 'ArrowLeft'].includes(e.key)) {
          e.preventDefault()
          step(e.key === 'ArrowRight' ? 1 : -1)
        }
      })
      on('pointerdown', (e) => {
        if (e.button || !e.isPrimary || items.length < 2) return
        later()
        drag = e
        moved = false
        velocity = 0
        target = null
      })
      on('pointermove', (e) => {
        if (e.pointerId !== drag?.pointerId) return
        const dx = drag.clientX - e.clientX
        if (!moved && Math.abs(dx) < 4) return
        moved = true
        host.setPointerCapture(e.pointerId)
        pos += dx
        velocity = Math.max(-2, Math.min(2, dx / Math.max(8, e.timeStamp - drag.timeStamp)))
        drag = e
        wake()
      })
      function release(e) {
        if (e.pointerId !== drag?.pointerId) return
        if (e.timeStamp - drag.timeStamp > 90) velocity = 0
        drag = null
        wake()
      }
      on('pointerleave', (e) => {
        if (!moved) release(e)
      })
      on('lostpointercapture', (e) => {
        if (e.target === host) release(e)
      })
      on('pointerup', release)
      on('pointercancel', release)
      host.addEventListener(
        'click',
        (e) => {
          const i = items.findIndex((n) => n.contains(e.target))
          if ((moved && e.detail) || (i >= 0 && Math.abs(wrap(points[i] - pos)) > 1)) {
            e.preventDefault()
            e.stopPropagation()
            if (!moved || !e.detail) go(i)
          }
        },
        { capture: true, signal },
      )
      on('wheel', (e) => {
        const dx = e.deltaX || (e.shiftKey && e.deltaY)
        if (!dx || items.length < 2) return
        e.preventDefault()
        pos += dx
        target = null
        velocity = 0
        wake()
      })
      function measure() {
        later()
        last = null
        const destination = target === null ? null : items[points.indexOf(nearest(target))]
        const point = nearest(pos)
        const selected = items[points.indexOf(point)]
        const offset = cycle ? wrap(pos - point) : 0
        if (items.length !== host.children.length || items.some((n, i) => n !== host.children[i])) clean()
        items = [...host.children]
        const gap = num('gap', 16),
          w = host.clientWidth
        cycle = 0
        widths = items.map((el) => {
          if (!original.has(el)) {
            ro.observe(el)
            const styles = ['translate', 'rotate', 'scale', 'z-index'].map((key) => [
              key,
              el.style.getPropertyValue(key),
              el.style.getPropertyPriority(key),
            ])
            original.set(el, styles)
          }
          return Math.max(1, el.offsetWidth)
        })
        points = widths.map((width) => {
          const center = cycle + width / 2
          cycle += width + gap
          return center
        })
        if (items.length > 1) {
          const extra = Math.max(0, (w + Math.max(...widths) * 1.2 - cycle) / items.length)
          points = points.map((p, i) => p + i * extra)
          cycle += extra * items.length
        }
        pos = (points[Math.max(0, items.indexOf(selected))] || 0) + (items.includes(selected) ? offset : 0)
        const index = items.indexOf(destination)
        target = index < 0 ? null : pos + wrap(points[index] - pos)
        if (items.length < 2) {
          drag = null
          velocity = 0
          root.querySelector('span').textContent = ''
        }
        dirty = false
      }
      return {
        setup() {
          for (const [el, styles] of original)
            if (el.parentNode !== host) {
              restore(el, styles)
              ro.unobserve(el)
              original.delete(el)
            }
          resize()
        },
        resize,
        finish() {
          velocity = 0
        },
        draw(dt) {
          if (dirty) measure()
          if (!items.length) return
          const auto = num('autoplay', 0) * 1000
          const running = auto && items.length > 1 && !hover && !host.matches(':focus-within') && !reduced()
          if (!drag) {
            if (!reduced() && Math.abs(velocity) > 0.12) {
              pos += velocity * dt
              velocity *= Math.exp(-dt / 180)
            } else {
              velocity = 0
              target ??= pos + wrap(nearest(pos) - pos)
              pos += (target - pos) * (reduced() ? 1 : 1 - Math.exp(-dt / 90))
              if (Math.abs(target - pos) < 0.5) {
                pos = target
                target = null
                const i = points.indexOf(nearest(pos))
                if (last !== items[i]) {
                  last = items[i]
                  root.querySelector('span').textContent = (attr('status') || '{index} / {total}')
                    .replace('{index}', i + 1)
                    .replace('{total}', items.length)
                }
                if (running) later(auto, () => step(1))
              }
            }
          }
          const w = Math.max(host.clientWidth, 1),
            bend = num('bend', 0.55, -1, 1)
          items.forEach((el, i) => {
            const x = wrap(points[i] - pos),
              r = x / w
            Object.assign(el.style, {
              translate: x + 'px ' + bend * r * x * 0.76 + 'px',
              rotate: Math.atan(bend * r * 1.52) + 'rad',
              scale: String(1 - 0.24 * Math.min(1, r * r * 6)),
              zIndex: String(Math.round(100000 / (1 + Math.abs(x)))),
            })
          })
          return !drag && (velocity || target !== null)
        },
      }
    },
  )
}
