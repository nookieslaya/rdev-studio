import { motion } from '../motion.js'

export function connectBadge(host) {
  return motion(
    host,
    {
      attributes: true,
      childList: true,
      subtree: true,
      attributeFilter: ['length', 'gravity', 'damping', 'strap-text', 'slot'],
    },
    ({ attr, num, wake, reduced, signal }) => {
      const root = host.shadowRoot,
        card = root.querySelector('div'),
        path = root.querySelector('#rope'),
        ribbon = root.querySelector('path')
      const [front, back] = root.querySelectorAll('article')
      const n = 12,
        rope = Array.from({ length: n + 1 }, (_, i) => ({ weight: i === 0 ? 0 : i === n ? 0.22 : 1 }))
      const end = rope[n]
      let length,
        drag,
        moved,
        flip = 0,
        angle = 0,
        acc = 0,
        hasBack,
        tilt = 0,
        spin = 0,
        quiet = 0
      function reset(slope) {
        rope.forEach((p, i) => {
          p.x = p.u = (Math.sin(slope) * length * i) / n
          p.y = p.v = (Math.cos(slope) * length * i) / n
        })
        drag = null
        acc = spin = quiet = 0
        tilt = -slope
      }
      function rest() {
        reset(0)
        angle = flip
      }
      function setup() {
        const next = num('length', 145, 20, 2000)
        if (length !== next) {
          const initial = length === undefined
          length = next
          reset(initial ? -0.38 : 0)
        }
        host.style.setProperty('--reach', length + 'px')
        hasBack = !!host.querySelector(':scope > [slot=back]')
        if (!hasBack) flip = 0
        root.querySelector('textPath').textContent = ((attr('strap-text') || '') + '   ').repeat(40)
      }
      function toggle() {
        if (hasBack) {
          flip = 180 - flip
          wake()
        }
      }
      const interactive = (e) => e.target.closest('a,button,input,textarea,select,[contenteditable]')
      card.addEventListener(
        'keydown',
        (e) => {
          if (e.key === 'Enter' && e.target === card) toggle()
        },
        { signal },
      )
      card.addEventListener(
        'click',
        (e) => {
          if (!interactive(e) && (!moved || !e.detail)) toggle()
        },
        { signal },
      )
      card.addEventListener('dragstart', (e) => e.preventDefault(), { signal })
      card.addEventListener(
        'pointerdown',
        (e) => {
          moved = false
          if (e.button || interactive(e) || reduced()) return
          quiet = 0
          drag = { id: e.pointerId, x: e.clientX - end.x, y: e.clientY - end.y, u: end.x, v: end.y }
          card.setPointerCapture(e.pointerId)
        },
        { signal },
      )
      host.addEventListener(
        'pointermove',
        (e) => {
          if (reduced()) return
          if (drag) {
            if (e.pointerId !== drag.id) return
            const u = e.clientX - drag.x,
              v = e.clientY - drag.y
            if (!moved && Math.hypot(u - end.x, v - end.y) < 4) return
            moved = true
            const scale = Math.max(1, Math.hypot(u, Math.max(0, v)) / length)
            drag.u = u / scale
            drag.v = Math.max(0, v) / scale
            // Break vertical symmetry when lifting a straight ribbon.
            if (drag.v < end.y && Math.abs(end.x) < 1) rope[6].u -= length * 0.01
            drag.time = e.timeStamp
          } else if (e.pointerType !== 'touch') end.u -= Math.max(-1, Math.min(1, (e.movementX || 0) * 0.07))
          quiet = 0
          wake()
        },
        { signal },
      )
      card.addEventListener(
        'lostpointercapture',
        (e) => {
          if (e.pointerId === drag?.id) {
            if (e.timeStamp - drag.time > 80) {
              end.u = end.x
              end.v = end.y
            }
            drag = null
            quiet = 0
            wake()
          }
        },
        { signal },
      )
      function step(friction, g) {
        const link = length / n
        for (let i = 1; i <= n; i++) {
          const p = rope[i],
            held = drag && p === end
          const dx = held ? drag.u - p.x : (p.x - p.u) * friction
          const dy = held ? drag.v - p.y : (p.y - p.v) * friction + g
          const scale = Math.max(1, Math.hypot(dx, dy) / (link * (held ? 1.6 : 0.85)))
          p.u = p.x
          p.v = p.y
          p.x += dx / scale
          p.y += dy / scale
        }
        for (let pass = 0; pass < 32; pass++) {
          for (let i = 1; i <= n; i++) {
            const a = rope[i - 1],
              b = rope[i],
              dx = b.x - a.x,
              dy = b.y - a.y
            const dist = Math.hypot(dx, dy)
            if (!dist) {
              b.y += link
              continue
            }
            const correction = 1 - link / dist
            const share = pass === 31 ? 0 : a.weight / (a.weight + (drag && i === n ? 0.01 : b.weight))
            a.x += dx * correction * share
            a.y += dy * correction * share
            b.x -= dx * correction * (1 - share)
            b.y -= dy * correction * (1 - share)
          }
        }
        const base = rope[n - 3]
        const goal = -Math.atan2(end.x - base.x, Math.max(link, end.y - base.y)) * 0.62
        spin = (spin + (goal - tilt) * 0.035) * 0.81
        tilt += spin
        const moving = rope.some((p) => Math.hypot(p.x - p.u, p.y - p.v) > 0.002)
        quiet = moving || Math.abs(goal - tilt) > 0.001 ? 0 : quiet + 1
        if (!drag && quiet > 10) {
          reset(0)
          quiet = 11
        }
      }
      return {
        setup,
        finish: rest,
        draw(dt) {
          if (reduced()) rest()
          const friction = 1 - num('damping', 0.015, 0.001, 0.2),
            g = Math.min(length, num('gravity', 1800, 10) / 14400)
          acc += dt
          while (acc >= 1000 / 120 && !reduced()) {
            acc -= 1000 / 120
            step(friction, g)
          }
          angle += (flip - angle) * (1 - Math.exp(-dt / 105))
          if (Math.abs(angle - flip) < 0.1) angle = flip
          const yaw = angle + tilt * 24,
            face = Math.cos((yaw * Math.PI) / 180) >= 0
          front.inert = !face
          back.inert = face
          front.style.visibility = face ? 'visible' : 'hidden'
          back.style.visibility = face ? 'hidden' : 'visible'
          const center = host.clientWidth / 2,
            { x, y } = end
          // Catmull-Rom samples shared by the ribbon and lettering.
          const line = [],
            edge = [],
            reverse = []
          for (let i = 0; i <= n * 4; i++) {
            const j = Math.floor(i / 4),
              t = i / 4 - j
            const sample = (k) => {
              const a = rope[Math.max(0, j - 1)][k],
                b = rope[j][k]
              const c = rope[Math.min(n, j + 1)][k],
                d = rope[Math.min(n, j + 2)][k]
              return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
            }
            line.push([center + sample('x'), sample('y')])
          }
          path.setAttribute('d', 'M' + line.join(' L'))
          line.forEach(([u, v], i) => {
            const a = line[i - 1] || line[i],
              b = line[i + 1] || line[i]
            const direction = Math.atan2(b[1] - a[1], b[0] - a[0])
            const width = 12 * Math.cos((yaw * Math.PI * i) / (180 * n * 4))
            const dx = width * Math.sin(direction),
              dy = -width * Math.cos(direction)
            edge.push([u + dx, v + dy])
            reverse.unshift([u - dx, v - dy])
          })
          ribbon.setAttribute('d', 'M' + edge.concat(reverse).join(' L') + ' Z')
          card.style.transform =
            'translate(' + x + 'px,' + (y - length) + 'px) rotate(' + tilt + 'rad) rotateY(' + yaw + 'deg)'
          return (!reduced() && quiet < 11) || angle !== flip
        },
      }
    },
  )
}
