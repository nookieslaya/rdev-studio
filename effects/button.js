export function connectButton(host, setup) {
  const b = host.querySelector('button,a')
  if (!b) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const controller = new AbortController()
  const {signal} = controller
  let on = (target, type, fn, opts = {}) =>
    target.addEventListener(type, fn, { ...opts, signal })
  let listen = (type, fn) => on(b, type, fn)
  let cleanup = (fn) => signal.addEventListener('abort', fn)
  let add = (cls, parent = b, tag = 'span') => {
    let el = document.createElement(tag)
    el.className = cls
    el.setAttribute('aria-hidden', 'true')
    parent.append(el)
    cleanup(() => el.remove())
    return el
  }
  let point = (e) => {
    let r = b.getBoundingClientRect()
    return e.clientX == null || (e.type === 'click' && !e.detail)
      ? [0.5, 0.5]
      : [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]
  }
  let animations = new Set()
  function animate(el, frames, duration = 450, options = {}) {
    if (!visible || document.hidden || reduced.matches) return
    let a = el.animate(frames, {
      duration,
      easing: 'ease-out',
      ...options,
    })
    animations.add(a)
    a.finished.catch(() => {}).finally(() => animations.delete(a))
    return a
  }
  let stop = () => animations.forEach((a) => a.cancel())
  on(reduced, 'change', stop)
  cleanup(stop)
  let status = () => {
    let s = add('rd-status', host, 'output')
    s.removeAttribute('aria-hidden')
    s.setAttribute('role', 'status')
    return s
  }
  let press = (start, end) => {
    let active
    function finish(e) {
      if (
        active == null ||
        (e.pointerId != null && active !== e.pointerId) ||
        (e.key && active !== e.key)
      )
        return
      active = null
      end()
    }
    listen('pointerdown', (e) => {
      if (e.button || b.disabled || active != null) return
      active = e.pointerId
      start(e)
    })
    listen('keydown', (e) => {
      if (![' ', 'Enter'].includes(e.key) || e.repeat || active != null)
        return
      active = e.key
      start(e)
    })
    for (let type of ['pointerup', 'pointercancel', 'keyup'])
      on(window, type, finish, { capture: true })
    listen('pointerleave', (e) => {
      if (e.pointerType === 'mouse') finish(e)
    })
    listen('lostpointercapture', finish)
    listen('blur', finish)
    on(window, 'blur', finish)
    on(document, 'visibilitychange', () => { if (document.hidden) finish({}) })
  }
  let visible = true
  function sync() {
    const active = visible && !document.hidden
    if (!active) stop()
    const mark = host.querySelector('.submit-mark')
    if (mark) mark.style.animationPlayState = active ? 'running' : 'paused'
  }
  const visibility = new IntersectionObserver(entries => {
    visible = entries.at(-1).isIntersecting
    sync()
  })
  visibility.observe(host)
  cleanup(() => visibility.disconnect())
  on(document, 'visibilitychange', sync)
  setup({
    host, reduced,
    b,
    on,
    listen,
    cleanup,
    add,
    point,
    animate,
    status,
    press,
    signal,
  })
  return () => controller.abort()
}

export function preserve(node, cleanup, ...keys) {
  for (const key of keys) {
    const value = node.getAttribute(key)
    cleanup(() => value === null ? node.removeAttribute(key) : node.setAttribute(key, value))
  }
}

export const svg = (path) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  path +
  '"/></svg>'
export const check = svg('M4 12l5 5L20 6')
