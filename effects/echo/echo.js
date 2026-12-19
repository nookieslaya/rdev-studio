const lens = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><radialGradient id="fade"><stop offset=".55" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient><circle cx="50" cy="50" r="50" fill="url(#fade)"/></svg>`
let nextId = 0

export function createEcho(host, root) {
  const content = root.querySelector('.content')
  const filter = root.querySelector('filter')
  filter.id = `rdev-echo-${++nextId}`
  filter.innerHTML = `
    <feFlood style="flood-color:var(--echo-left, #fd547e)"/><feComposite in2="SourceAlpha" operator="in"/>
    <feOffset result="warm"/>
    <feFlood style="flood-color:var(--echo-right, #53e7fa)"/><feComposite in2="SourceAlpha" operator="in"/>
    <feOffset result="cool"/>
    <feMerge result="copies"><feMergeNode in="warm"/><feMergeNode in="cool"/></feMerge>
    <feImage result="lens"/>
    <feComposite in="copies" in2="lens" operator="in" result="echo"/>
    <feMerge><feMergeNode in="echo"/><feMergeNode in="SourceGraphic"/></feMerge>`
  const mask = filter.querySelector('feImage')
  mask.setAttribute('href', `data:image/svg+xml,${encodeURIComponent(lens)}`)
  const offsets = [...filter.querySelectorAll('feOffset')]
  const listeners = new AbortController()
  let point = null
  let keyboard = false
  const read = (name, fallback, max) => {
    const raw = host.getAttribute(name)
    const n = Number(raw)
    return raw?.trim() && Number.isFinite(n) ? Math.min(max, Math.max(0, n)) : fallback
  }

  function clear() {
    content.style.removeProperty('filter')
    content.style.removeProperty('transform')
  }
  function update() {
    if (!point && !keyboard) { clear(); return }
    const {left, top, width, height} = content.getBoundingClientRect()
    const x = point ? point.x - left : width / 2
    const y = point ? point.y - top : height / 2
    const radius = read('radius', 84, 400)
    const spread = read('spread', 6, 40)
    mask.setAttribute('x', x - radius)
    mask.setAttribute('y', y - radius)
    mask.setAttribute('width', radius * 2)
    mask.setAttribute('height', radius * 2)
    offsets.forEach((offset, i) => {
      const distance = i === 0 ? -spread : spread
      offset.setAttribute('dx', distance)
      offset.setAttribute('dy', distance * .28)
    })
    content.style.filter = `url(#${filter.id})`
    // Safari drops a filter with feImage unless the element has a transform of its own.
    content.style.transform = 'translate(0)'
  }
  const on = (name, handler) => host.addEventListener(name, handler, {signal:listeners.signal})
  const follow = ({clientX: x, clientY: y}) => { point = {x, y}; update() }
  const leave = () => { point = null; update() }
  for (const event of ['pointerenter','pointermove','pointerdown']) on(event, follow)
  on('pointerleave', leave)
  on('pointercancel', leave)
  on('pointerup', ({pointerType}) => { if (pointerType !== 'mouse') leave() })
  on('focus', () => { keyboard = host.matches(':focus-visible'); update() })
  on('blur', () => { keyboard = false; update() })
  return {update, destroy() { listeners.abort(); clear() }}
}
