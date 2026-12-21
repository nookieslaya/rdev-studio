export function setup(host, on, reduced, setting) {
  const meter = host.querySelector('progress')
  if (!meter) return
  // Without max, values are percentages; a given max is kept.
  const max = meter.getAttribute('max')
  if (max == null) meter.max = 100
  const fill = document.createElement('span')
  fill.setAttribute('aria-hidden', 'true')
  function render() {
    fill.style.transitionDuration = setting('duration', 320, 0, 1500) + 'ms'
    const part = Math.max(0, meter.position), done = part === 1
    fill.style.transform = 'scaleX(' + part + ')'
    if (done && !fill.classList.contains('finished') && host.hasAttribute('data-running'))
      fill.classList.add('shine')
    if (!done) fill.classList.remove('shine')
    fill.classList.toggle('finished', done)
  }
  render()
  host.append(fill)
  const changes = new MutationObserver(render)
  changes.observe(meter, { attributes: true, attributeFilter: ['value', 'max'] })
  changes.observe(host, { attributes: true, attributeFilter: ['duration'] })
  let visible = false
  on(fill, 'animationend', () => fill.classList.remove('shine'))
  const sync = () => {
    const running = visible && !document.hidden && !reduced.matches
    if (!running) fill.classList.remove('shine')
    host.toggleAttribute('data-running', running)
  }
  on(reduced, 'change', sync)
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  view.observe(host)
  on(document, 'visibilitychange', sync)
  return () => {
    changes.disconnect()
    view.disconnect()
    host.removeAttribute('data-running')
    fill.remove()
    if (max == null) meter.removeAttribute('max')
  }
}
