import { motion } from '../motion.js'
import { words } from '../letters.js'

export function connectSwell(host) {
  const view = host.shadowRoot.querySelector('div'),
    read = host.shadowRoot.querySelector('small')
  return motion(
    host,
    {
      attributeFilter: ['from', 'to', 'radius', 'style', 'class'],
      childList: true,
      subtree: true,
      characterData: true,
    },
    ({ signal, wake, num, reduced }) => {
      let letters = [],
        from,
        to,
        radius,
        variable,
        pointer,
        stale = false,
        time = 0
      function measure() {
        stale = false
        const probe = document.createElement('i')
        probe.textContent = 'Hamburg'
        probe.style.position = 'absolute'
        view.append(probe)
        const widths = [350, 450, 550, 750].map((weight) => {
          probe.style.fontWeight = weight
          return probe.getBoundingClientRect().width
        })
        variable = new Set(widths).size > 2
        probe.remove()
        for (const { box, glyph } of letters) {
          box.style.width = ''
          glyph.style.fontWeight = from
          glyph.style.transform = ''
        }
        for (const l of letters) l.scale = 1
        for (const l of letters) l.width = l.box.getBoundingClientRect().width
        for (const l of letters) {
          l.box.style.width = l.width + 'px'
          l.value = 0
        }
        wake()
      }
      function setup() {
        from = num('from', 350, 1, 1000)
        to = num('to', 650, 1, 1000)
        radius = num('radius', 110, 1)
        letters = words(view, read, host.textContent.trim())
        measure()
      }
      document.fonts.addEventListener('loadingdone', measure, { signal })
      for (const type of ['pointermove', 'pointerdown'])
        host.addEventListener(
          type,
          (e) => {
            if (!reduced()) {
              pointer = e
              time = 3000
              wake()
            }
          },
          { signal },
        )
      for (const type of ['pointerleave', 'pointercancel', 'pointerup'])
        host.addEventListener(
          type,
          (e) => {
            if (type !== 'pointerup' || e.pointerType !== 'mouse') {
              pointer = null
              wake()
            }
          },
          { signal },
        )
      function draw(dt) {
        if (stale) measure()
        time += dt
        let moving = time < 2400
        letters.forEach((l, i) => {
          const r = l.box.getBoundingClientRect()
          const distance = pointer
            ? Math.hypot(pointer.clientX - r.left - r.width / 2, pointer.clientY - r.top - r.height / 2) /
              radius
            : Math.abs(time / 1600 - 0.25 - i / letters.length) * 4
          const target = 0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, distance))
          l.value += (target - l.value) * (1 - Math.exp(-dt / 95))
          if (Math.abs(target - l.value) > 0.002) moving = true
          else l.value = target
        })
        if (variable) {
          for (const l of letters) l.glyph.style.fontWeight = from + (to - from) * l.value
          // The measured width still has the scale of the last frame.
          for (const l of letters) l.scale *= l.width / (l.glyph.getBoundingClientRect().width || l.width || 1)
        }
        for (const l of letters)
          l.glyph.style.transform = variable
            ? 'scaleX(' + l.scale + ')'
            : 'scale(' + (1 + 0.1 * Math.sign(to - from) * l.value) + ')'
        return moving
      }
      return {
        setup,
        // Measuring changes the layout, so it waits for the next frame.
        resize() {
          stale = true
        },
        draw,
        finish() {
          pointer = null
          time = 3000
          measure()
        },
        play() {
          if (!reduced()) {
            pointer = null
            time = 0
            wake()
          }
        },
      }
    },
  )
}
