export function setup(host, on, reduced, setting) {
  const input = host.querySelector('input[type=checkbox]')
  if (!input) return
  let pulse
  const stop = () => pulse?.cancel()
  let visible = false
  const view = new IntersectionObserver(entries => {
    visible = entries.at(-1).isIntersecting
    host.toggleAttribute('data-running', visible && !document.hidden)
    if (!visible) stop()
  })
  view.observe(input)
  on(document, 'visibilitychange', () => host.toggleAttribute('data-running', visible && !document.hidden))
  on(input, 'change', () => {
    stop()
    if (!visible || document.hidden || reduced.matches) return
    pulse = input.animate({ scale: ['1', '1.08 .86', '.98 1.04', '1'] },
      setting('duration', 330, 0, 900))
  })
  on(document, 'visibilitychange', stop)
  on(reduced, 'change', stop)
  return () => {
    view.disconnect()
    host.removeAttribute('data-running')
    stop()
  }
}
