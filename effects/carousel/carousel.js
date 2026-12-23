const still = matchMedia('(prefers-reduced-motion: reduce)')

export function connectCarousel(host) {
  const track = host.firstElementChild
  if (!track) return
  const events = new AbortController(), {signal} = events
  const text = (name, fallback) => host.getAttribute(name) || fallback
  const make = (tag, data) => Object.assign(document.createElement(tag), tag === 'button' ? {type:'button'} : {}, data)
  const controls = make('div'), back = make('button'), places = make('div'), thumb = make('i'), next = make('button'), status = make('span')
  controls.dataset.controls = places.dataset.places = ''
  back.dataset.step = -1
  next.dataset.step = 1
  status.setAttribute('role', 'status')
  controls.append(back, places, next, status)
  host.append(controls)
  host.dataset.ready = ''
  const own = Object.entries({role:'region', 'aria-roledescription':'carousel'}).filter(([name]) => !host.hasAttribute(name))
  for (const [name, value] of own) host.setAttribute(name, value)
  const named = !host.hasAttribute('aria-label') && !host.hasAttribute('aria-labelledby')

  let slides = [], aim = null, frame, timer, asked = false
  const side = () => getComputedStyle(host).direction === 'rtl' ? 'right' : 'left'
  const gap = slide => slide.getBoundingClientRect()[side()] - track.getBoundingClientRect()[side()]
  const end = () => Math.abs(track.scrollLeft) >= track.scrollWidth - track.clientWidth - 2
  const first = () => slides.reduce((best, slide, i) => Math.abs(gap(slide)) < Math.abs(gap(slides[best])) - 1 ? i : best, 0)

  function show() {
    frame = 0
    if (!slides.length) return
    thumb.style.width = track.clientWidth / track.scrollWidth * 100 + '%'
    thumb.style.insetInlineStart = Math.abs(track.scrollLeft) / track.scrollWidth * 100 + '%'
  }
  function settle() {
    aim = null
    if (!slides.length) return
    const at = end() ? slides.length - 1 : first()
    ;[...places.querySelectorAll('button')].forEach((button, i) => i === at ? button.setAttribute('aria-current', 'true') : button.removeAttribute('aria-current'))
    if (asked) status.textContent = text('status', '{index} of {count}').replace('{index}', at + 1).replace('{count}', slides.length)
    asked = false
  }
  function go(index) {
    asked = true
    aim = index
    track.scrollBy({left:gap(slides[index]), behavior:still.matches ? 'instant' : 'smooth'})
    clearTimeout(timer)
    timer = setTimeout(settle, 700)
  }
  function step(by) {
    const from = aim ?? first()
    // After the last slide the row starts again.
    if (by > 0 && (end() || from === slides.length - 1)) go(0)
    else if (by < 0 && from === 0) go(slides.length - 1)
    else go(from + by)
  }
  function build() {
    slides = [...track.children]
    if (named) host.setAttribute('aria-label', text('label', 'Slides'))
    back.setAttribute('aria-label', text('previous-label', 'Previous'))
    next.setAttribute('aria-label', text('next-label', 'Next'))
    places.replaceChildren(...slides.map((_, i) => {
      const button = make('button')
      button.setAttribute('aria-label', text('slide-label', 'Go to slide {index}').replace('{index}', i + 1))
      button.onclick = () => go(i)
      return button
    }), thumb)
    fit()
  }
  function fit() {
    const scrolls = track.scrollWidth > track.clientWidth + 2
    controls.hidden = !scrolls
    // A row of plain photos has nothing to focus, so the keyboard needs the row itself.
    if (scrolls && !track.querySelector('a[href], button, input')) { track.tabIndex = 0; track.dataset.stop = '' }
    else if ('stop' in track.dataset) { track.removeAttribute('tabindex'); delete track.dataset.stop }
    show()
    settle()
  }
  track.addEventListener('scroll', () => {
    frame ||= requestAnimationFrame(show)
    clearTimeout(timer)
    timer = setTimeout(settle, 140)
  }, {signal, passive:true})
  for (const type of ['pointerdown', 'wheel', 'keydown']) track.addEventListener(type, () => { asked = true; aim = null }, {signal, passive:true})
  back.onclick = () => step(-1)
  next.onclick = () => step(1)
  // A new height inside the observer itself would be reported as an error.
  let turn
  const size = new ResizeObserver(() => {
    cancelAnimationFrame(turn)
    turn = requestAnimationFrame(fit)
  })
  size.observe(track)
  const changes = new MutationObserver(build)
  changes.observe(track, {childList:true})
  changes.observe(host, {attributeFilter:['label', 'previous-label', 'next-label', 'slide-label', 'style']})
  build()
  return () => {
    events.abort()
    size.disconnect()
    changes.disconnect()
    cancelAnimationFrame(frame)
    cancelAnimationFrame(turn)
    clearTimeout(timer)
    controls.remove()
    delete host.dataset.ready
    for (const [name] of own) host.removeAttribute(name)
    if (named) host.removeAttribute('aria-label')
    if ('stop' in track.dataset) { track.removeAttribute('tabindex'); delete track.dataset.stop }
  }
}
