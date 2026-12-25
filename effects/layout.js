import { numberSetting } from './motion.js'

export const clamp = (x) => Math.max(0, Math.min(1, x))

// Rebind parts after structural edits. Restore only properties we own.
export function layout(host, settings, mount) {
  let dispose
  const list = new MutationObserver(bind)
  function bind() {
    list.disconnect()
    dispose?.()
    const control = new AbortController()
    const { signal } = control
    const undo = []
    const listen = (node, event, fn) => node?.addEventListener(event, fn, { signal })
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    let box = host.parentElement
    while (box && !/auto|scroll|overlay/.test(getComputedStyle(box).overflowY)) box = box.parentElement
    if (box === document.scrollingElement || (box === document.body && getComputedStyle(document.documentElement).overflowY === 'visible')) box = null
    const height = () => (box ? box.clientHeight : innerHeight)
    const top = (node) =>
      node.getBoundingClientRect().top - (box ? box.getBoundingClientRect().top + box.clientTop : 0)
    const scroll = (dy) => (box || window).scrollBy({ top: dy, behavior: 'instant' })
    const saved = new WeakMap()
    function set(node, key, value) {
      if (!node) return
      const style = key.startsWith('$')
      const name = style ? key.slice(1) : key
      const write = (v) =>
        style
          ? node.style.setProperty(name, v ?? '')
          : v == null
            ? node.removeAttribute(name)
            : node.setAttribute(name, v)
      if (!saved.has(node)) saved.set(node, new Set())
      if (!saved.get(node).has(key)) {
        saved.get(node).add(key)
        const old = style ? node.style.getPropertyValue(name) : node.getAttribute(name)
        const priority = style && node.style.getPropertyPriority(name)
        const hadStyle = node.hasAttribute('style')
        undo.push(() => {
          if (style) {
            node.style.setProperty(name, old, priority)
            if (!hadStyle && !node.getAttribute('style')) node.removeAttribute('style')
          } else write(old)
        })
      }
      write(value)
    }
    let visible = false,
      frame = 0,
      sizing = 0
    const live = () => !signal.aborted && visible && !document.hidden && !still.matches
    const ask = () => {
      if (live())
        frame ||= requestAnimationFrame(() => {
          frame = 0
          if (live()) draw?.()
        })
    }
    // Sizing changes the observed boxes, so wait for the next frame.
    const resize = new ResizeObserver(() => {
      sizing ||= requestAnimationFrame(() => {
        sizing = 0
        update()
      })
    })
    const { size, draw, finish, clean } =
      mount({ set, listen, still, height, top, scroll, live, resize, num: numberSetting(host) }) || {}
    function update() {
      if (signal.aborted) return
      size?.()
      if (!live()) finish?.()
      if (!still.matches) draw?.()
    }
    const io = new IntersectionObserver((entries) => {
      visible = entries.at(-1).isIntersecting
      update()
    })
    io.observe(host)
    for (const node of [host, ...host.children, box]) if (node) resize.observe(node)
    listen(window, 'resize', update)
    listen(document, 'visibilitychange', update)
    listen(still, 'change', update)
    if (draw) listen(box || window, 'scroll', ask)
    const attrs = new MutationObserver(update)
    attrs.observe(host, { attributeFilter: [...settings, 'dir'] })
    update()
    list.observe(host, { childList: true, subtree: true, attributeFilter: ['src', 'srcset', 'sizes'] })
    dispose = () => {
      control.abort()
      cancelAnimationFrame(frame)
      cancelAnimationFrame(sizing)
      resize.disconnect()
      attrs.disconnect()
      io.disconnect()
      clean?.()
      undo.reverse().forEach((fn) => fn())
    }
  }
  bind()
  return () => {
    list.disconnect()
    dispose()
  }
}
