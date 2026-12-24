// The Flap look: whatever changes, turns over like a plate on a departure board.
// Hover, focus and simple on and off states need only flap.css.
const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
const span = (className, ...children) => {
  const node = document.createElement('span')
  node.className = className
  node.append(...children)
  return node
}
const cover = '.flap-turn'
const own = box => [...box.childNodes].filter(node => !node.matches?.(cover))
const clean = node => { node.querySelectorAll?.(cover).forEach(old => old.remove()); return node }
const chip = n => `var(--chip-${n % 5 + 1})`

// What a plate shows now: its content and its colors.
function look(box) {
  const style = getComputedStyle(box)
  const nodes = own(box).map(node => clean(node.cloneNode(true)))
  const plate = style.getPropertyValue('--plate').trim(), {color} = style
  return {nodes, plate, color, key:[nodes.map(node => node.textContent + (node.getAttribute?.('tone') ?? '')).join(''), plate, color].join('|')}
}
function face({nodes = [], plate, color}, style) {
  const node = span('flap-face', ...nodes.map(child => child.cloneNode(true)))
  // Copies must not repeat an id of the page.
  for (const child of node.querySelectorAll('[id]')) child.removeAttribute('id')
  node.style.cssText = `--plate:${plate};color:${color};padding:${style.padding};gap:${style.gap};justify-content:${{center:'center', right:'end', end:'end'}[style.align] ?? 'start'}`
  return node
}

const running = new Map()
const stop = box => running.get(box)?.()
// Turns the plate from one look to another. `by` is a color that shows on the way.
async function turn(box, from, to, {by, delay = 0, time = 230, up = false} = {}) {
  stop(box)
  if (calm.matches || document.hidden || !box.checkVisibility?.({visibilityProperty:true})) return
  const computed = getComputedStyle(box), style = {padding:computed.padding, gap:computed.gap, align:computed.display.includes('grid') ? 'center' : computed.textAlign}
  const half = (name, paint) => span('flap-half ' + name, face(paint, style))
  const plate = span('flap-turn', half('', from), half('low', from))
  plate.ariaHidden = 'true'
  box.append(plate)
  let live = true, timer, wake
  const end = () => { live = false; clearTimeout(timer); wake?.(); plate.remove(); running.delete(box) }
  running.set(box, end)
  if (delay) await new Promise(done => { wake = done; timer = setTimeout(done, delay) })
  const empty = {plate:by, color:'transparent'}
  for (const [old, next, easing] of by ? [[from, empty, 'cubic-bezier(.5, 0, .8, .6)'], [empty, to, 'cubic-bezier(.3, .2, .3, 1.2)']] : [[from, to, 'cubic-bezier(.4, .1, .3, 1.15)']]) {
    if (!live) return
    const leaf = up ? span('flap-leaf up', half('', old), half('back', next)) : span('flap-leaf', half('', old), half('back', next))
    // The leaf carries the half that moves in front and the half it becomes behind.
    leaf.firstChild.classList.toggle('low', up)
    leaf.lastChild.classList.toggle('low', !up)
    plate.replaceChildren(half('', up ? old : next), half('low', up ? next : old), leaf)
    const options = {duration:time, easing, fill:'forwards'}
    // Safari can show both sides at once, so they also change places halfway.
    leaf.firstChild.animate({opacity:[1, 1, 0, 0], offset:[0, .5, .5, 1]}, options)
    leaf.lastChild.animate({opacity:[0, 0, 1, 1], offset:[0, .5, .5, 1]}, options)
    await leaf.animate({transform:['rotateX(0)', `rotateX(${up ? 180 : -180}deg)`]}, options).finished.catch(() => {})
  }
  if (live) end()
}
const watchFor = (node, options, change) => {
  const watch = new MutationObserver(change)
  watch.observe(node, options)
  return watch
}

function label(host) {
  let last = look(host)
  const watch = watchFor(host, {childList:true, characterData:true, subtree:true, attributes:true, attributeFilter:['tone']}, () => {
    const now = look(host)
    if (now.key === last.key) return
    turn(host, last, now, {time:260})
    last = now
  })
  return () => { watch.disconnect(); stop(host) }
}

function button(host) {
  const box = host.querySelector('button, a')
  if (!box) return
  const words = paint => paint.nodes.map(node => node.textContent).join()
  let last = look(box)
  const watch = watchFor(box, {childList:true, characterData:true, subtree:true}, () => {
    const now = look(box)
    if (words(now) === words(last)) return
    // Only the words change: the colors are those under the pointer now.
    turn(box, {...now, nodes:last.nodes}, now, {time:280})
    last = now
  })
  return () => { watch.disconnect(); stop(box) }
}

// Buttons of which one is chosen. The plate that was chosen and the new one turn together.
const states = (selector, attributes) => host => {
  const boxes = () => [...host.querySelectorAll(selector)]
  const read = () => new Map(boxes().map(box => [box, look(box)]))
  let last = read()
  // A press starts from what is under the pointer.
  const press = () => { last = read() }
  const watch = watchFor(host, {childList:true, subtree:true, attributes:true, attributeFilter:attributes}, list => {
    if (list.every(({target, addedNodes, removedNodes}) => target.closest(cover) || [...addedNodes, ...removedNodes].some(node => node.matches?.(cover)))) return
    const now = read()
    // Pages can be new elements in the same places.
    const old = [...last.values()]
    ;[...now].forEach(([box, next], i) => {
      const before = last.get(box) ?? old[i]
      if (before && before.plate !== next.plate) turn(box, before, next, {time:240})
    })
    last = now
  })
  for (const event of ['pointerdown', 'keydown']) host.addEventListener(event, press, true)
  return () => {
    watch.disconnect()
    for (const event of ['pointerdown', 'keydown']) host.removeEventListener(event, press, true)
    boxes().forEach(stop)
  }
}

function table(host) {
  const body = host.querySelector('tbody')
  if (!body) return
  // Long tables turn only their first rows.
  const rows = () => [...body.rows].slice(0, 60)
  const read = () => rows().map(row => [...row.cells].map(look))
  const still = () => body.querySelectorAll('th, td, rdev-label').forEach(stop)
  const seen = row => { const {top, bottom} = row.getBoundingClientRect(); return bottom > 0 && top < innerHeight }
  let last = read()
  const paint = sorted => {
    const now = read()
    rows().forEach((row, r) => seen(row) && now[r].forEach((next, c) => {
      const old = last[r]?.[c], cell = row.cells[c]
      if (!old || old.key === next.key) return
      // A label turns by itself when only its state changed.
      if (!sorted && cell.querySelector('rdev-label')) return
      turn(cell, old, next, {by:chip(r + c), delay:sorted ? Math.min(r, 12) * 38 + Math.min(c, 8) * 52 : 0, time:sorted ? 170 : 210})
    }))
    last = now
  }
  // The rows are read before the table sorts them, and turned right after.
  const sort = () => {
    still()
    last = read()
    queueMicrotask(() => {
      if (!calm.matches) for (const row of body.rows) row.getAnimations().forEach(move => move.cancel())
      paint(true)
      watch.takeRecords()
    })
  }
  const watch = watchFor(body, {childList:true, characterData:true, subtree:true}, list => {
    if (list.some(({target}) => !target.parentElement?.closest(cover) && !target.closest?.(cover))) paint(false)
  })
  host.addEventListener('sort', sort)
  return () => { watch.disconnect(); host.removeEventListener('sort', sort); still() }
}

function calendar(host) {
  const months = host.querySelector('.rd-months')
  if (!months) return
  let first = months.firstChild
  const read = () => {
    const found = new Map(), days = [...months.querySelectorAll('[data-day]')], ends = days.filter(day => day.hasAttribute('data-end')).map(day => +day.dataset.day)
    // The days between show their color while the last day is still being chosen.
    for (const day of days) day.toggleAttribute('data-in', +day.dataset.day > ends[0] && +day.dataset.day < ends.at(-1))
    ;[...months.children].forEach((month, m) => {
      found.set(m + ' name', {box:month.caption, order:m * 3, ...look(month.caption)})
      ;[...month.tBodies[0].rows].forEach((row, r) => [...row.cells].forEach((cell, c) => {
        const box = cell.querySelector('button')
        if (box) found.set(`${m} ${r} ${c}`, {box, day:+box.dataset.day, order:m * 3 + r + c, ...look(box)})
      }))
    })
    return found
  }
  let last = read()
  const watch = watchFor(months, {childList:true, subtree:true, attributes:true, attributeFilter:['data-end', 'aria-pressed']}, () => {
    const now = read(), page = months.firstChild !== first
    first = months.firstChild
    if (page && !calm.matches) months.getAnimations().forEach(move => move.cancel())
    const changed = [...now].filter(([place, next]) => last.get(place)?.key !== next.key)
    const start = Math.min(...changed.map(([, next]) => next.day || Infinity))
    for (const [place, next] of changed) {
      const old = last.get(place) ?? {plate:'transparent', color:'transparent'}
      turn(next.box, old, next, page ? {by:chip(next.order), delay:next.order * 24, time:140} : {delay:Math.min((next.day - start) * 26, 420), time:210})
    }
    last = now
  })
  return () => {
    watch.disconnect()
    for (const {box} of last.values()) stop(box)
    for (const day of months.querySelectorAll('[data-in]')) day.removeAttribute('data-in')
  }
}

// Writes a letter on its plate and turns to it.
function write(cell, letter, options) {
  if (cell.textContent === letter && !options?.again) return
  stop(cell)
  const old = look(cell)
  cell.textContent = letter
  if (options) turn(cell, old, look(cell), options)
}
const row = () => { const node = span('flaps'); node.ariaHidden = 'true'; return node }

function stepper(host) {
  const input = host.querySelector('input'), reel = host.querySelector('.rd-reel')
  if (!input || !reel) return
  const plates = row()
  host.append(plates)
  let value, last = 0
  const paint = () => {
    const text = input.value, next = +text, size = Math.max(text.length, input.max.length, input.min.length, 1)
    if (plates.dataset.text === text && plates.children.length === size) return
    plates.dataset.text = text
    // Quick clicks and holding skip the color, so every turn ends before the next one.
    const now = performance.now(), pause = now - last, quick = pause < 440
    last = now
    while (plates.children.length > size) plates.firstChild.remove()
    while (plates.children.length < size) plates.prepend(span('flap'))
    ;[...text.padStart(size)].forEach((letter, i) => write(plates.children[i], letter.trim(),
      value === undefined ? null : {up:next < value, by:quick ? null : chip(i), time:quick ? Math.max(40, Math.min(170, pause * .8)) : 180}))
    value = next
  }
  const watch = watchFor(reel, {subtree:true, childList:true, attributes:true, characterData:true}, paint)
  host.addEventListener('input', paint)
  paint()
  return () => { watch.disconnect(); host.removeEventListener('input', paint); [...plates.children].forEach(stop); plates.remove() }
}

function passcode(host) {
  const box = host.querySelector('.rd-slots')
  if (!box) return
  const slots = [...box.querySelectorAll('.rd-slot')], plates = row()
  plates.append(...slots.map((slot, i) => {
    const node = span('flap')
    node.style.setProperty('--i', i)
    node.style.setProperty('--fall', chip(i))
    node.toggleAttribute('data-gap', slot.hasAttribute('data-gap'))
    return node
  }))
  plates.style.setProperty('--count', slots.length)
  box.after(plates)
  let state = host.dataset.state, last = slots.map((_, i) => look(plates.children[i])), first = true
  const paint = () => {
    const moved = host.dataset.state !== state
    state = host.dataset.state
    const added = slots.filter((slot, i) => slot.textContent && !plates.children[i].textContent).length
    let order = 0
    slots.forEach((slot, i) => {
      const cell = plates.children[i], text = slot.textContent, old = last[i]
      cell.toggleAttribute('data-open', slot.hasAttribute('data-here') && !text)
      if (own(cell).map(node => node.textContent).join('') !== text) { stop(cell); cell.textContent = text }
      const next = last[i] = look(cell)
      if (first || old.key === next.key) return
      turn(cell, old, next, {by:!moved && text ? chip(i) : null, up:!text, delay:moved && text ? i * 70 : added > 1 ? order++ * 60 : 0, time:moved ? 240 : 170})
    })
    first = false
  }
  // Changes that belong together arrive as one repaint.
  const watch = watchFor(box, {subtree:true, childList:true, attributes:true, attributeFilter:['data-here']}, paint)
  watch.observe(host, {attributes:true, attributeFilter:['data-state']})
  paint()
  return () => { watch.disconnect(); [...plates.children].forEach(stop); plates.remove() }
}

// Counter draws in its shadow root, so its plates and their rules go there.
const counter = pieces => host => {
  const root = host.shadowRoot, read = root?.querySelector('#read'), reels = root?.querySelector('[part=text]')
  if (!read || !reels) return
  const sheet = document.createElement('style'), plates = row()
  sheet.textContent = pieces + '[part=text]{display:none!important}.flaps{align-items:center;gap:.05em;white-space:pre}.flaps>:not(.flap){font-variant-numeric:tabular-nums}'
  root.append(sheet, plates)
  let shown = false
  const paint = again => {
    const letters = [...read.textContent]
    while (plates.children.length > letters.length) plates.firstChild.remove()
    while (plates.children.length < letters.length) plates.prepend(span(''))
    letters.forEach((letter, i) => {
      const cell = plates.children[i], digit = /\p{Nd}/u.test(letter)
      cell.className = digit ? 'flap' : ''
      if (!digit) { stop(cell); cell.textContent = letter }
      else if (again) { stop(cell); cell.textContent = ''; write(cell, letter, {by:chip(i), delay:i * 70, time:200}) }
      else write(cell, letter, shown ? {by:chip(i), delay:i * 40, time:190} : null)
    })
  }
  paint()
  const watch = watchFor(read, {childList:true, characterData:true, subtree:true}, () => paint(shown && plates.textContent === read.textContent))
  // The number turns up when it is first seen.
  const sight = new IntersectionObserver(entries => {
    if (!entries.at(-1).isIntersecting) return
    sight.disconnect()
    shown = true
    paint(true)
  })
  sight.observe(host)
  return () => { watch.disconnect(); sight.disconnect(); [...plates.children].forEach(stop); sheet.remove(); plates.remove() }
}

// Everything a color falls over. The list replaces "rdev-falls" in flap.css.
const falls = ['rdev-button[data-flap] > :is(button, a)', 'rdev-field[data-flap] > label', 'rdev-calendar[data-flap] :is(.rd-presets button, .rd-turn)', 'rdev-stepper[data-flap] > button', 'rdev-choice[data-flap] input:is([type=checkbox], [type=radio])', 'rdev-choice[data-flap][card] label',
  'rdev-pagination[data-flap] [data-pages] :is(a, button)', 'rdev-segment[data-flap] > button', 'rdev-tabs[data-flap] [role=tab]', 'rdev-tags[data-flap] .rd-tray button', 'rdev-menu[data-flap] [role=menuitem]',
  'rdev-header[data-flap] nav a', 'rdev-footer[data-flap] li > a', 'rdev-breadcrumbs[data-flap] :is(a, button)', 'rdev-carousel[data-flap] [data-step]', 'rdev-card[data-flap] > div', 'rdev-fold[data-flap] > details > summary', 'rdev-file-drop[data-flap]'].join(', ')

const looks = {
  label, button, table, calendar, stepper, passcode,
  pagination:states('[data-pages] :is(a, button)', ['aria-current']), segment:states(':scope > button', ['aria-pressed']), tabs:states('[role=tab]', ['aria-selected']),
  submit:states(':scope > :is(button, a)', ['data-state'])
}
// These need only the styles.
const styled = 'field choice card alert avatar range color switch progress hold tags combobox command chart menu drawer dialog tooltip toast header footer sidebar breadcrumbs carousel skeleton empty fold file-drop'.split(' ')
export const flapped = [...Object.keys(looks), 'counter', ...styled]

export function connectFlap(css, pieces) {
  looks.counter = counter(pieces)
  const sheet = document.createElement('style')
  sheet.dataset.flapLook = ''
  // The name twice: the look wins over the elements in any order of loading.
  sheet.textContent = (pieces + css).replaceAll('rdev-falls', falls).replaceAll('[data-flap]', '[data-flap][data-flap]')
  document.head.append(sheet)

  const names = flapped.map(name => 'rdev-' + name).join(), dressed = new Map()
  // These build their parts again after a move or a changed setting.
  const built = 'rdev-calendar, rdev-stepper, rdev-passcode, rdev-table, rdev-pagination, rdev-segment, rdev-tabs'
  function undress(host) {
    dressed.get(host)?.()
    dressed.delete(host)
    host.removeAttribute('data-flap')
  }
  function refresh(host, again) {
    if (host.closest(cover)) return
    const on = host.isConnected && host.matches(':defined') && !!host.closest('[look]')?.matches('[look~=flap]')
    if (dressed.has(host) && (!on || again)) undress(host)
    if (!on) {
      if (!host.matches(':defined')) customElements.whenDefined(host.localName).then(() => refresh(host))
      return
    }
    if (dressed.has(host)) return
    host.setAttribute('data-flap', '')
    dressed.set(host, looks[host.localName.slice(5)]?.(host))
  }
  const within = (node, run) => {
    if (node.nodeType !== 1 || /^flap/.test(node.className)) return
    if (node.matches(names)) run(node)
    node.querySelectorAll(names).forEach(run)
  }
  const watch = new MutationObserver(list => {
    const hosts = new Map()
    for (const {type, target, addedNodes, removedNodes} of list) {
      if (type === 'attributes') { within(target, host => hosts.set(host, hosts.get(host))); continue }
      for (const node of removedNodes) within(node, host => hosts.set(host, hosts.get(host)))
      for (const node of addedNodes) {
        within(node, host => hosts.set(host, hosts.get(host) || host.matches(built)))
        // The element made its own parts anew.
        if (dressed.has(target) && target.matches(built) && node.nodeType === 1 && !/^flap/.test(node.className)) hosts.set(target, true)
      }
    }
    for (const [host, again] of hosts) refresh(host, again)
  })
  watch.observe(document, {childList:true, subtree:true, attributes:true, attributeFilter:['look']})
  document.querySelectorAll(names).forEach(host => refresh(host))
  calm.addEventListener('change', () => { if (calm.matches) for (const end of [...running.values()]) end() })
  document.addEventListener('visibilitychange', () => { if (document.hidden) for (const end of [...running.values()]) end() })
}
