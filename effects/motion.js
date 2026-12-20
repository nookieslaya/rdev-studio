export function numberSetting(host) {
  const attr = (k) => host.getAttribute(k)
  return (k, d, min = 0, max = Infinity) => {
    const v = Number(attr(k))
    return attr(k)?.trim() && Number.isFinite(v) && v >= min && v <= max ? v : d
  }
}

export function motion(host, options, init) {
  const controller = new AbortController(),
    { signal } = controller
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  const attr = (k) => host.getAttribute(k)
  const num = numberSetting(host)
  let visible = false,
    frame = 0,
    last = 0,
    reduced = preference.matches
  const active = () => visible && !document.hidden && !signal.aborted
  let timer
  const later = (ms, fn) => {
    clearTimeout(timer)
    if (fn && active() && !reduced) timer = setTimeout(fn, ms)
  }
  const wake = () => {
    if (active() && !frame)
      frame = requestAnimationFrame((t) => {
        frame = 0
        const dt = last ? Math.min(50, t - last) : 0
        last = t
        if (active() && draw(dt) && !reduced) wake()
        else last = 0
      })
  }

  const { setup, draw, finish, resize, play } = init({ later, signal, attr, num, wake, reduced: () => reduced })
  const sync = () => {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    frame = last = 0
    reduced = preference.matches
    if (reduced) finish()
    wake()
  }
  const io = new IntersectionObserver((entries) => {
    visible = entries.at(-1).isIntersecting
    sync()
  })
  io.observe(host)
  const ro = new ResizeObserver(() => {
    resize?.()
    wake()
  })
  ro.observe(host)
  const mo = new MutationObserver(() => {
    setup()
    sync()
  })
  mo.observe(host, options)
  document.addEventListener('visibilitychange', sync, { signal })
  preference.addEventListener('change', sync, { signal })
  signal.onabort = () => {
    io.disconnect()
    ro.disconnect()
    mo.disconnect()
    clearTimeout(timer)
    cancelAnimationFrame(frame)
  }
  setup()
  sync()
  return { play, dispose: () => controller.abort() }
}
