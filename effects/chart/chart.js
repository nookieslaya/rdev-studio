const make = (tag, name, text) => {
  const node = document.createElement(tag)
  if (name) node.className = name
  if (text != null) node.textContent = text
  return node
}
// Reads 1,234.5 and 1.234,5, with any minus sign. NaN when there is no number.
function number(text) {
  const digits = text.replace(/[^\d.,]/g, '').replace(/[.,]+$/, ''), comma = digits.lastIndexOf(','), dot = digits.lastIndexOf('.')
  const decimal = comma > dot ? (dot < 0 && /^\d{1,3}(,\d{3})+$/.test(digits) ? '' : ',') : digits.split('.').length > 2 ? '' : '.'
  const value = digits ? Number(digits.replace(/[.,]/g, (mark, index) => mark === decimal && index === Math.max(comma, dot) ? '.' : '')) : NaN
  return /^[^\d]*[-−–]/.test(text) ? -value : value
}

const short = new Intl.NumberFormat('en', {notation:'compact', maximumFractionDigits:2})

// Round steps for the axis: 1, 2, 2.5 or 5 times a power of ten.
function scale(low, high) {
  const rough = (high - low || 1) / 4, power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 2.5, 5, 10].find(size => size * power >= rough) * power
  return {step, from:Math.floor(low / step), to:Math.ceil((high || (low ? 0 : 1)) / step)}
}

// The table inside is the data. It stays on the page for screen readers and for "Show table".
export function connectChart(host) {
  const table = host.querySelector('table')
  if (!table) return
  const view = make('div', 'chart-view'), key = make('div', 'chart-key'), plot = make('div', 'chart-plot')
  const names = make('div', 'chart-names'), tip = make('div', 'chart-tip'), say = make('div', 'chart-say'), toggle = make('button', 'chart-toggle')
  toggle.type = 'button'
  plot.tabIndex = 0
  plot.setAttribute('role', 'img')
  key.ariaHidden = names.ariaHidden = 'true'
  say.setAttribute('role', 'status')
  const word = (name, usual) => host.getAttribute(name) || usual
  let data, at = -1

  function read() {
    let rows = [...table.rows].filter(row => row.cells.length > 1 && row.parentNode !== table.tFoot)
    const top = rows.find(row => row.parentNode === table.tHead) ?? (rows[0] && [...rows[0].cells].slice(1).every(cell => cell.tagName === 'TH') ? rows[0] : null)
    const cells = row => [...row.cells].slice(1, 3)
    rows = rows.filter(row => row !== top && row.parentNode !== table.tHead).map(row => ({
      name:row.cells[0].textContent.trim(),
      texts:cells(row).map(cell => cell.textContent.trim() || '–'),
      values:cells(row).map(cell => number(cell.dataset.value ?? cell.textContent))
    }))
    const values = rows.flatMap(row => row.values).filter(Number.isFinite), series = Math.max(0, ...rows.map(row => row.values.length))
    const heads = Array.from({length:series}, (_, index) => top?.cells[index + 1]?.textContent.trim() ?? '')
    data = {heads, rows, usable:values.length > 0, ...scale(Math.min(0, ...values), Math.max(0, ...values))}
    // The unit of the first value, such as € or %, also goes on the axis.
    const first = rows.find(row => Number.isFinite(row.values[0])), text = first?.texts[0] ?? ''
    const before = text.match(/^[-−–]?\s*([^\d\s.,−–-]*)/)[1], after = number(text) === first?.values[0] ? text.match(/\s?[^\d\s.,]*$/)[0] : ''
    data.unit = value => (value < 0 ? '−' : '') + before + short.format(Math.abs(value)) + after
  }

  function draw() {
    read()
    const {heads, rows, step, from, to, usable} = data, line = host.getAttribute('type') === 'line'
    // Without a single number the table itself stays in view.
    host.toggleAttribute('data-ready', usable)
    view.hidden = toggle.hidden = !usable
    if (!usable) return show(-1)
    const place = value => (value / step - from) / (to - from), zero = place(0)
    view.classList.toggle('line', line)
    key.replaceChildren(...heads.length > 1 && heads.some(Boolean) ? heads.map(name => make('span', '', name)) : [])
    plot.setAttribute('aria-label', (table.caption?.textContent.trim() || 'Chart') + '. ' + word('hint-label', 'Use the arrow keys to read the values.'))
    label()
    const grid = make('div', 'chart-grid')
    for (let index = from; index <= to; index++) {
      const mark = make('i', from < 0 && !index ? 'zero' : '')
      mark.append(make('span', '', data.unit(Number((index * step).toFixed(6)))))
      mark.style.bottom = (index - from) / (to - from) * 100 + '%'
      grid.append(mark)
    }
    const marks = make('div', 'chart-marks')
    rows.forEach(row => {
      const slot = make('div', 'chart-slot')
      row.values.forEach(value => {
        const known = Number.isFinite(value), end = known ? place(value) : zero
        const mark = make('b', known ? value < 0 ? 'down' : '' : 'none')
        mark.style.setProperty('--size', Math.abs(end - zero))
        mark.style.setProperty('--low', Math.min(end, zero))
        mark.style.setProperty('--end', end)
        slot.append(mark)
      })
      marks.append(slot)
    })
    if (line) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      svg.setAttribute('viewBox', '0 0 100 100')
      svg.setAttribute('preserveAspectRatio', 'none')
      for (let series = heads.length - 1; series >= 0; series--) {
        const path = document.createElementNS(svg.namespaceURI, 'path')
        let open = false
        // A missing value leaves a gap. A point between two gaps is drawn as a dot.
        path.setAttribute('d', rows.map(({values}, index) => {
          const known = Number.isFinite(values[series]), spot = known && `${(index + .5) / rows.length * 100} ${100 - place(values[series]) * 100}`
          const part = !known ? '' : open ? 'L' + spot : `M${spot}L${spot}`
          open = known
          return part
        }).join(''))
        svg.append(path)
      }
      marks.prepend(svg)
    }
    plot.replaceChildren(grid, marks, tip)
    names.replaceChildren(...rows.map(row => make('span', '', row.name)))
    show(-1)
    fit()
  }

  // Names that would touch are left out, starting with every second one.
  function fit() {
    const widest = Math.max(...Array.from(names.children, name => name.textContent.length)) * 8 + 12
    const every = Math.max(1, Math.ceil(widest * names.children.length / (names.clientWidth || 1)))
    Array.from(names.children).forEach((name, index) => { name.hidden = index % every !== 0 })
  }

  // Only the keyboard speaks: a moving pointer would never stop talking.
  function show(index, aloud) {
    at = index
    const said = data.rows[index]
    say.textContent = aloud && said ? [said.name, ...said.texts.map((text, series) => (text + ' ' + data.heads[series]).trim())].join(', ') : ''
    const slots = plot.querySelectorAll('.chart-slot')
    slots.forEach((slot, order) => slot.classList.toggle('on', order === index))
    tip.classList.toggle('on', index >= 0)
    if (index < 0) return tip.replaceChildren()
    tip.replaceChildren(make('span', '', said.name), ...said.texts.map((text, series) => {
      const entry = make('strong', '', text)
      if (data.heads.length > 1) entry.append(make('small', '', ' ' + data.heads[series]))
      return entry
    }))
    const box = plot.querySelector('.chart-marks').getBoundingClientRect(), outer = plot.getBoundingClientRect()
    const middle = box.left - outer.left + (index + .5) / data.rows.length * box.width
    tip.style.left = Math.min(outer.width - tip.offsetWidth, Math.max(0, middle - tip.offsetWidth / 2)) + 'px'
  }

  const point = event => {
    const box = plot.querySelector('.chart-marks').getBoundingClientRect()
    show(Math.min(data.rows.length - 1, Math.max(0, Math.floor((event.clientX - box.left) / box.width * data.rows.length))))
  }
  const press = event => {
    const last = data.rows.length - 1
    const next = {ArrowRight:Math.min(last, at + 1), ArrowLeft:at < 0 ? last : Math.max(0, at - 1), Home:0, End:last, Escape:-1}[event.key]
    if (next === undefined) return
    event.preventDefault()
    show(next, true)
  }
  const leave = () => { if (document.activeElement !== plot) show(-1) }
  const label = () => { toggle.textContent = host.hasAttribute('data-table') ? word('chart-label', 'Show chart') : word('table-label', 'Show table') }
  const flip = () => { host.toggleAttribute('data-table'); label() }
  view.append(key, plot, names, say)
  host.append(view, toggle)
  draw()

  plot.addEventListener('pointermove', point)
  plot.addEventListener('pointerdown', point)
  plot.addEventListener('pointerleave', leave)
  plot.addEventListener('keydown', press)
  plot.addEventListener('blur', () => show(-1))
  toggle.addEventListener('click', flip)
  const changes = new MutationObserver(draw)
  changes.observe(table, {childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:['data-value']})
  changes.observe(host, {attributes:true, attributeFilter:['type', 'table-label', 'chart-label', 'hint-label']})
  // Fitting changes the watched box, so it waits for the next frame.
  let frame
  const size = new ResizeObserver(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(fit) })
  size.observe(names)
  // The marks grow once, when the chart comes into view.
  const seen = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) { view.classList.add('seen'); seen.disconnect() }
  }, {threshold:.2})
  seen.observe(plot)
  return () => {
    changes.disconnect(); size.disconnect(); seen.disconnect(); cancelAnimationFrame(frame)
    view.remove(); toggle.remove()
    delete host.dataset.ready
    host.removeAttribute('data-table')
  }
}
