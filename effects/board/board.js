// A board of plates, as at a station: it writes words, shows a photo across all plates and turns to the next slide.
const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
const make = (className, ...children) => {
  const node = document.createElement('div')
  node.className = className
  node.append(...children)
  return node
}
const count = (host, name, fallback, limit) => {
  const value = Number(host.getAttribute(name))
  return Number.isInteger(value) && value > 0 ? Math.min(value, limit) : fallback
}
const color = tone => /^[1-5]$/.test(tone) ? `var(--_${tone})` : 'var(--_light)'

// Lines of capital letters. <br> starts a new one, &shy; marks where a long word may be cut.
function wrap(node, columns) {
  const copy = node.cloneNode(true), lines = []
  copy.querySelectorAll?.('br').forEach(br => br.replaceWith('\n'))
  // Line breaks of the code are only spaces.
  const text = node.querySelector?.('br') ? copy.textContent.replace(/[^\S\n]+/g, ' ') : copy.textContent.replace(/\s+/g, ' ')
  for (const part of text.toUpperCase().split('\n')) {
    let line = ''
    const put = word => {
      if (line && [...line + ' ' + word].length > columns) { lines.push(line); line = '' }
      line += (line && ' ') + word
    }
    for (const word of part.trim().split(' ').filter(Boolean)) {
      const whole = word.replaceAll('\u00ad', '')
      if ([...whole].length <= columns) { put(whole); continue }
      for (const piece of word.split('\u00ad')) {
        const letters = [...piece]
        while (letters.length) put(letters.splice(0, columns).join(''))
      }
    }
    if (line) lines.push(line)
  }
  return lines
}

export function connectBoard(host) {
  const root = host.shadowRoot, box = root.querySelector('.plates'), slot = root.querySelector('slot'), timers = new Set()
  let plates = [], run = 0, seen = false, word, shape

  const slides = () => [...host.children]
  const current = () => slides()[Math.min(Math.max(0, Math.trunc(Number(host.getAttribute('index'))) || 0), slides().length - 1)]
  const wait = time => new Promise(done => { const timer = setTimeout(() => { timers.delete(timer); done() }, time); timers.add(timer) })

  // What every plate should show: a letter with its color, or a part of the photo.
  function paints() {
    if (word) {
      const letters = [...host.textContent.replace(/\s+/g, ' ').trim().toUpperCase()], tone = host.getAttribute('tone') ?? '1'
      return {columns:Math.max(1, letters.length), rows:1, list:letters.map(letter => ({letter:letter.trim(), color:color(tone)}))}
    }
    const slide = current(), {width, height} = box.getBoundingClientRect(), narrow = width > 0 && width < 640
    const wide = count(host, 'columns', 12, 40), columns = narrow ? Math.ceil(wide / 2) : wide, least = count(host, 'rows', 4, 20)
    const image = slide?.querySelector('img'), texts = [...slide?.children ?? []].filter(node => !node.matches('img, picture'))
    const top = [], bottom = []
    for (const node of texts.length ? texts : slide ? [slide] : []) {
      const last = node.matches('time, [data-end]')
      for (const line of wrap(node, columns)) last ? bottom.push(' '.repeat(columns - [...line].length) + line) : top.push(line)
    }
    const rows = Math.max(narrow ? Math.round(least * 1.5) : least, top.length + bottom.length), tone = color(slide?.dataset.tone ?? '1')
    const lines = [...top, ...Array(rows - top.length - bottom.length).fill(''), ...bottom].map(line => [...line])
    let photo
    if (image?.naturalWidth && width) {
      const gap = parseFloat(getComputedStyle(box).columnGap) || 0, ratio = image.naturalWidth / image.naturalHeight
      // The photo covers the whole board, so each plate shows its own part.
      const w = Math.max(width, height * ratio), h = w / ratio, place = getComputedStyle(image).objectPosition.split(' ').map(part => part.endsWith('%') ? parseFloat(part) : 50)
      const left = (w - width) * place[0] / 100, over = (h - height) * (place[1] ?? 50) / 100
      photo = (row, column) => `url(${JSON.stringify(image.currentSrc || image.src)}) ${-(left + column * (width + gap) / columns)}px ${-(over + row * (height + gap) / rows)}px / ${w}px ${h}px no-repeat`
    }
    return {columns, rows, list:Array.from({length:columns * rows}, (_, i) => {
      const row = Math.floor(i / columns), letter = lines[row][i % columns]?.trim()
      if (letter) return {letter, color:row >= rows - bottom.length ? color() : tone}
      return photo ? {photo:photo(row, i % columns)} : {}
    })}
  }

  const half = (side, paint) => {
    const face = make('face')
    if (paint.photo) face.style.background = paint.photo
    if (paint.color) face.style.setProperty('--c', paint.color)
    if (paint.letter) face.append(Object.assign(document.createElement('b'), {textContent:paint.letter}))
    return make('half ' + side, face)
  }
  const rest = (plate, paint) => { plate.paint = paint; plate.replaceChildren(half('up', paint), half('low', paint)) }
  const settle = () => { run++; timers.forEach(clearTimeout); timers.clear(); for (const plate of plates) { plate.busy = false; rest(plate, plate.home) } }

  async function turn(plate, to, delay = 0) {
    const mine = run
    if (delay) await wait(delay)
    // One plain plate goes by on the way, as on a real board.
    for (const next of [{}, to]) {
      if (mine !== run) return
      const leaf = make('leaf', half('up', plate.paint), half('low', next)), last = next === to
      plate.replaceChildren(half('up', next), half('low', plate.paint), leaf)
      const options = {duration:last ? 300 : 170, easing:last ? 'cubic-bezier(.3, .2, .3, 1.15)' : 'ease-in', fill:'forwards'}
      await leaf.animate({transform:['rotateX(0)', 'rotateX(-180deg)']}, options).finished.catch(() => {})
      if (mine !== run) return
      rest(plate, next)
    }
  }

  const pen = document.createElement('canvas').getContext('2d')
  // Wide fonts get smaller letters, narrow ones larger.
  function measure() {
    const {fontWeight, fontFamily} = getComputedStyle(box)
    pen.font = `${fontWeight} 100px ${fontFamily}`
    box.style.setProperty('--_wide', (Math.max(pen.measureText('M').width, pen.measureText('W').width) / 100 || 1).toFixed(3))
  }

  function draw(move) {
    word = !host.firstElementChild
    host.toggleAttribute('data-line', word)
    slot.assign(...word ? [...host.childNodes].filter(node => node.nodeType === 3) : [current()].filter(Boolean))
    const {columns, rows, list} = paints(), next = columns + '/' + rows, same = next === shape
    shape = next
    settle()
    if (!same) {
      box.dataset.columns = columns
      box.style.setProperty('--columns', columns)
      box.style.setProperty('--rows', rows)
      box.replaceChildren(...plates = list.map(() => make('plate')))
    }
    const moving = move && !calm.matches && !document.hidden && seen
    plates.forEach((plate, i) => {
      plate.home = list[i]
      // A word waits on empty plates until it is seen.
      if (!same) rest(plate, moving || word && !seen && !calm.matches ? {} : list[i])
      if (!moving) { if (same) rest(plate, word && !seen && !calm.matches ? {} : list[i]) }
      else if (JSON.stringify(plate.paint) !== JSON.stringify(list[i])) turn(plate, list[i], word ? 60 + i * 70 : (i % columns) * 45 + Math.floor(i / columns) * 70)
    })
  }

  const events = new AbortController(), {signal} = events
  // A mouse passes over the plates, a finger taps them. Scrolling stays free.
  const play = async event => {
    const plate = event.target.closest('.plate')
    if (!plate || plate.busy || calm.matches || !host.hasAttribute('play')) return
    const mine = run, i = plates.indexOf(plate), columns = Number(box.dataset.columns)
    plate.busy = true
    await turn(plate, {letter:plate.home.letter, color:color(String((i % columns + Math.floor(i / columns) * 2) % 5 + 1))})
    if (mine === run) await turn(plate, plate.home, 500)
    if (mine === run) plate.busy = false
  }
  // Browsers repeat events under a resting mouse when the page changes there, so only another plate counts.
  let over
  box.addEventListener('pointermove', event => {
    const plate = event.target.closest('.plate')
    if (event.pointerType !== 'mouse' || plate === over) return
    over = plate
    play(event)
  }, {signal})
  box.addEventListener('pointerleave', () => { over = null }, {signal})
  box.addEventListener('click', play, {signal})
  // The photo of the slide arrives, or a larger one replaces it.
  host.addEventListener('load', event => { if (current()?.contains(event.target)) draw() }, {signal, capture:true})
  calm.addEventListener('change', () => { if (calm.matches) settle() }, {signal})
  document.addEventListener('visibilitychange', () => { if (document.hidden) settle() }, {signal})

  const watch = new MutationObserver(() => draw(true))
  watch.observe(host, {childList:true, characterData:true, subtree:true, attributes:true, attributeFilter:['index', 'columns', 'rows', 'tone', 'data-tone', 'src', 'srcset']})
  const sight = new IntersectionObserver(entries => {
    const first = !seen
    seen = entries.at(-1).isIntersecting
    if (!seen) settle()
    else if (first && word) draw(true)
  }, {threshold:.2})
  sight.observe(host)
  measure()
  draw()
  document.fonts?.addEventListener('loadingdone', measure, {signal})
  let size = box.offsetWidth + 'x' + box.offsetHeight
  let frame
  const room = new ResizeObserver(() => {
    const now = box.offsetWidth + 'x' + box.offsetHeight
    if (now === size) return
    size = now
    cancelAnimationFrame(frame)
    if (!word) frame = requestAnimationFrame(() => draw())
  })
  room.observe(box)
  return () => { settle(); cancelAnimationFrame(frame); events.abort(); watch.disconnect(); sight.disconnect(); room.disconnect(); host.removeAttribute('data-line') }
}
