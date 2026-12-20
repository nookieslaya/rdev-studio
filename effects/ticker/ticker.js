import { motion } from '../motion.js'

export function connectTicker(host) {
  const row = host.shadowRoot.querySelector('div'),
    slot = row.firstElementChild,
    clip = row.parentNode
  return motion(
    host,
    { attributeFilter: ['speed', 'boost', 'style', 'class'] },
    ({ num, wake, signal, reduced }) => {
      let copies = [],
        width = 0,
        offset = 0,
        speed,
        extra = 0,
        dir = 1,
        last = scrollY,
        hover = false,
        focus = false
      function clear() {
        copies.forEach((c) => c.remove())
        copies = []
      }
      function fit() {
        changes.disconnect()
        clear()
        for (const node of slot.assignedNodes())
          changes.observe(node, { subtree: true, attributes: true, childList: true, characterData: true })
        width = slot.getBoundingClientRect().width
        if (!slot.assignedNodes().length || !width || reduced()) return
        offset %= width
        const style = getComputedStyle(slot)
        for (let i = 0; i < 1 + Math.ceil(host.clientWidth / width); i++) {
          const c = document.createElement('div')
          c.slot = 'copies'
          c.inert = true
          c.setAttribute('aria-hidden', 'true')
          Object.assign(c.style, {
            display: 'flex',
            alignItems: 'center',
            gap: style.columnGap,
            paddingRight: style.paddingRight,
            width: 'max-content',
          })
          for (const node of slot.assignedNodes()) c.append(node.cloneNode(true))
          // Only the original fields participate in submission and validation.
          c.querySelectorAll('input,select,textarea,button').forEach((field) =>
            field.setAttribute('form', ''),
          )
          c.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'))
          c.querySelectorAll('[name]').forEach((n) => n.removeAttribute('name'))
          host.append(c)
          copies.push(c)
        }
        wake()
      }
      const changes = new MutationObserver(fit)
      const observer = new ResizeObserver(fit)
      observer.observe(slot)
      slot.addEventListener('slotchange', fit, { signal })
      signal.addEventListener('abort', () => {
        changes.disconnect()
        observer.disconnect()
        clear()
      })
      host.addEventListener(
        'load',
        (event) => {
          if (!copies.some((copy) => copy.contains(event.target))) fit()
        },
        { capture: true, signal },
      )
      host.addEventListener(
        'pointerenter',
        (e) => {
          hover = e.pointerType === 'mouse'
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
      host.addEventListener(
        'focusin',
        (e) => {
          focus = true
          if (reduced() || !e.target.matches(':focus-visible')) return
          row.style.transform = ''
          const rect = e.target.getBoundingClientRect(),
            box = clip.getBoundingClientRect()
          if (rect.left < box.left) clip.scrollLeft += rect.left - box.left
          if (rect.right > box.right) clip.scrollLeft += rect.right - box.right
        },
        { signal },
      )
      host.addEventListener(
        'focusout',
        () => {
          focus = false
          if (!reduced()) clip.scrollLeft = 0
          wake()
        },
        { signal },
      )
      host.addEventListener(
        'click',
        (e) => {
          if (e.target !== host || reduced()) return
          const x = e.clientX - slot.getBoundingClientRect().left
          for (const el of slot.assignedElements()) {
            const r = el.getBoundingClientRect()
            if (
              x % width >= r.left - slot.getBoundingClientRect().left &&
              x % width <= r.right - slot.getBoundingClientRect().left
            )
              el.click()
          }
        },
        { signal },
      )
      window.addEventListener(
        'scroll',
        () => {
          const delta = scrollY - last
          last = scrollY
          const boost = num('boost', 0.45, 0, 1)
          if (!delta || !boost || hover || focus || reduced()) return
          dir = Math.sign(delta)
          extra = Math.min(900 * boost, extra + Math.abs(delta) * boost * 3)
          wake()
        },
        { signal },
      )
      function draw(dt) {
        if (!slot.assignedNodes().length || !width || focus || reduced()) return false
        if (!copies.length) fit()
        if (!hover) {
          extra *= Math.exp(-dt / 320)
          if (extra < 0.1) extra = 0
          offset =
            (((offset + (dir * Math.sign(speed) * (Math.abs(speed) + extra) * dt) / 1000) % width) + width) %
            width
        }
        row.style.transformOrigin = offset + 'px center'
        row.style.transform =
          'translateX(' + -offset + 'px) skewX(' + (-Math.sign(speed) * dir * extra) / 100 + 'deg)'
        return !hover && speed !== 0
      }
      return {
        setup() {
          speed = num('speed', 40, -5000, 5000)
          dir = 1
          fit()
        },
        resize: fit,
        draw,
        finish() {
          clear()
          row.style.transform = ''
          extra = offset = 0
        },
      }
    },
  )
}
