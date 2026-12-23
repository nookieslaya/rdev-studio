import {make, icon, assign, send} from '../parts.js'
import {day, date, iso, fromIso, weekday, today, read} from './dates.js'

const monthOf = n => { const d = date(n); return d.getUTCFullYear() * 12 + d.getUTCMonth() }
const first = month => day(Math.floor(month / 12), month % 12, 1)

export function setup({host, field:from, on, set, word, put, watch, still, animate}) {
  // Two fields hold the first and the last day. One field holds a single day.
  const to = host.querySelectorAll('input')[1]
  const locale = language()
  const format = options => new Intl.DateTimeFormat(locale, {timeZone:'UTC', ...options})
  const full = format({weekday:'long', day:'numeric', month:'long', year:'numeric'}), short = format({weekday:'short', day:'numeric', month:'short'})
  const title = format({month:'long', year:'numeric'}), letters = format({weekday:'short'}), numbers = new Intl.NumberFormat(locale)
  const shift = host.hasAttribute('sunday') ? 1 : 0
  const column = n => (weekday(n) + shift) % 7
  const low = () => Math.max(fromIso(from.min) ?? -Infinity, host.hasAttribute('no-past') ? today() : -Infinity)
  const high = () => fromIso((to ?? from).max || from.max) ?? Infinity
  const allowed = n => n >= low() && n <= high()
  let start, end, hover = null, focus, view, saving = false, rows = [], cells = new Map()

  const typed = make('input', {type:'text', 'aria-label':word('field-label', to ? 'Dates' : 'Date'), autocomplete:'off', spellcheck:'false', placeholder:word('placeholder', to ? 'Type “next weekend” or “12–18 Jan”' : 'Type “tomorrow” or “12 Jan”')})
  const hint = make('p', {class:'rd-hint', role:'status'})
  const presets = make('div', {class:'rd-presets', role:'group', 'aria-label':word('field-label', to ? 'Dates' : 'Date')})
  const back = make('button', {type:'button', class:'rd-turn', 'aria-label':word('back-label', 'Earlier')}, icon('left'))
  const next = make('button', {type:'button', class:'rd-turn', 'aria-label':word('next-label', 'Later')}, icon('right'))
  const months = make('div', {class:'rd-months'})
  put(host, make('div', {class:'rd-field'}, typed, hint), presets, make('div', {class:'rd-pages'}, back, months, next))
  for (const input of [from, to]) if (input) {
    set(input, {hidden:''})
    for (const label of input.labels ?? []) on(label, 'click', event => { if (!host.contains(event.target)) { event.preventDefault(); typed.focus() } })
    on(input, 'invalid', event => { event.preventDefault(); hint.textContent = input.validationMessage; typed.focus() })
  }
  for (const text of word('presets', to ? 'This weekend, Next weekend, Next week' : 'Today, Tomorrow').split(',').map(text => text.trim())) {
    if (!read(text)) continue
    const button = make('button', {type:'button'}, text)
    on(button, 'click', () => pick(...read(text)))
    presets.append(button)
  }
  presets.hidden = !presets.children.length

  function language() {
    try { return Intl.getCanonicalLocales(host.getAttribute('locale') || host.closest('[lang]')?.lang || undefined)[0] } catch {}
  }
  const wide = () => !!months.children[1]?.offsetParent

  function draw(turn = 0) {
    const now = today()
    rows = []
    cells = new Map()
    months.replaceChildren(...[view, view + 1].map(month => {
      const one = first(month), last = first(month + 1) - 1, name = title.format(date(one))
      const body = make('tbody')
      for (let week = one - column(one); week <= last; week += 7) {
        const ribbon = make('span', {class:'rd-ribbon'}), row = make('tr')
        for (let i = 0; i < 7; i++) {
          const n = week + i, cell = make('td')
          if (!i) cell.append(ribbon)
          if (n >= one && n <= last) {
            const button = make('button', {type:'button', tabindex:'-1', 'aria-label':full.format(date(n)), 'aria-disabled':allowed(n) ? null : 'true', 'aria-current':n === now ? 'date' : null, 'data-day':n}, numbers.format(date(n).getUTCDate()))
            cells.set(n, button)
            cell.append(button)
          }
          row.append(cell)
        }
        rows.push({ribbon, week, a:Math.max(one, week), b:Math.min(last, week + 6)})
        body.append(row)
      }
      // 1 January 2024 was a Monday.
      const head = Array.from({length:7}, (_, i) => make('th', {scope:'col'}, letters.format(date(day(2024, 0, 1 + i - shift)))))
      return make('table', {'aria-label':name}, make('caption', {}, name), make('thead', {}, make('tr', {}, ...head)), body)
    }))
    back.setAttribute('aria-disabled', first(view) <= low())
    next.setAttribute('aria-disabled', first(view + 1) > high())
    paint(false)
    if (turn) animate(months, [{translate:`${turn * 36}px`, opacity:0}, {translate:'0', opacity:1}], 300)
  }
  // The ribbon of each week stretches to the days it covers.
  function paint(moves = true) {
    const far = end ?? hover
    const [a, b] = start == null ? [0, -1] : far == null ? [start, start] : [Math.min(start, far), Math.max(start, far)]
    months.toggleAttribute('data-still', !moves || still())
    for (const row of rows) {
      const x = Math.max(a, row.a), y = Math.min(b, row.b), on = x <= y && b > a
      const edge = a > row.b ? row.b - row.week + 1 : row.a - row.week
      row.ribbon.style.setProperty('--a', on ? x - row.week : edge)
      row.ribbon.style.setProperty('--b', on ? y - row.week + 1 : edge)
      row.ribbon.toggleAttribute('data-on', on)
    }
    for (const [n, button] of cells) {
      button.tabIndex = n === focus ? 0 : -1
      button.disabled = from.disabled
      button.toggleAttribute('data-end', start != null && (n === a || n === b))
      button.setAttribute('aria-pressed', start != null && n >= a && n <= b && (end != null || n === start))
    }
    if (!cells.has(focus)) cells.get([...cells.keys()].find(allowed))?.setAttribute('tabindex', '0')
    for (const node of [typed, back, next, ...presets.children]) node.disabled = from.disabled
  }

  const range = (a, b) => b == null ? short.format(date(a)) : short.formatRange(date(a), date(b))
  function count(a, b) {
    if (host.getAttribute('count') !== 'days') return `${numbers.format(b - a)} ${b - a === 1 ? 'night' : 'nights'}`
    return new Intl.NumberFormat(locale, {style:'unit', unit:'day', unitDisplay:'long'}).format(b - a + 1)
  }
  const ask = () => word('hint-label', 'Now choose the last day')
  function say() {
    hint.textContent = start == null || !to ? '' : end == null ? ask() : count(start, end)
    if (document.activeElement !== typed) typed.value = start == null ? '' : range(start, end)
  }
  function save() {
    assign(from, start == null ? '' : iso(start))
    if (to) assign(to, end == null ? '' : iso(end))
    say()
    saving = true
    for (const input of [from, to]) if (input) send(input)
    saving = false
  }

  function pick(a, b) {
    if (a == null || !allowed(a) || (to && b != null && !allowed(b))) return false
    start = focus = a
    end = to ? b ?? null : null
    hover = null
    const month = monthOf(a), turn = Math.sign(month - view)
    if (month < view || month > view + (wide() ? 1 : 0)) { view = month; draw(turn) } else paint()
    if (document.activeElement === typed) typed.blur()
    save()
    return true
  }
  function press(n) {
    if (!allowed(n)) return
    focus = n
    if (!to || start == null || end != null || n === start) { start = n; end = null }
    else [start, end] = n < start ? [n, start] : [start, n]
    hover = null
    paint()
    save()
  }
  function turn(by) {
    if ((by < 0 ? back : next).ariaDisabled === 'true') return
    view += by
    draw(by)
  }
  const open = () => to && start != null && end == null
  function go(n) {
    n = Math.min(high(), Math.max(low(), n))
    focus = n
    const month = monthOf(n), two = wide()
    if (month < view) { view = month; draw(-1) } else if (month > view + (two ? 1 : 0)) { view = two ? month - 1 : month; draw(1) }
    if (open()) hover = n
    paint()
    cells.get(n).focus()
    if (open() && n !== start) hint.textContent = count(Math.min(start, n), Math.max(start, n))
  }

  on(back, 'click', () => turn(-1))
  on(next, 'click', () => turn(1))
  on(months, 'click', event => { const button = event.target.closest('[data-day]'); if (button) press(+button.dataset.day) })
  on(months, 'pointermove', event => {
    if (event.pointerType === 'touch' || !open()) return
    const button = event.target.closest('[data-day]'), n = +button?.dataset.day
    if (!button || n === hover || !allowed(n)) return
    hover = n
    paint()
    hint.textContent = n === start ? ask() : count(Math.min(start, n), Math.max(start, n))
  })
  on(months, 'pointerleave', () => { if (hover != null) { hover = null; paint(); say() } })
  on(months, 'keydown', event => {
    if (!event.target.dataset.day) return
    const n = +event.target.dataset.day, d = date(n)
    const month = by => { const m = monthOf(n) + by; return Math.min(first(m) + d.getUTCDate() - 1, first(m + 1) - 1) }
    const target = {ArrowLeft:n - 1, ArrowRight:n + 1, ArrowUp:n - 7, ArrowDown:n + 7, Home:n - column(n), End:n + 6 - column(n), PageUp:month(-1), PageDown:month(1)}[event.key]
    if (target != null) { event.preventDefault(); go(target) }
    else if (event.key === 'Escape' && open()) { event.preventDefault(); host.clear() }
  })

  // Words become dates while you type. Enter takes them.
  let found = null
  on(typed, 'focus', () => typed.select())
  for (const type of ['input', 'change']) on(typed, type, event => {
    event.stopPropagation()
    if (type === 'change') return
    const text = typed.value.trim()
    found = read(text)
    if (found && (!allowed(found[0]) || (to && found[1] != null && !allowed(found[1])))) found = null
    hint.textContent = !found ? '' : to ? `↵ ${range(...found)}${found[1] == null ? '' : ` · ${count(...found)}`}` : `↵ ${range(found[0])}`
  })
  on(typed, 'keydown', event => {
    if (event.key !== 'Enter' || event.isComposing) return
    event.preventDefault()
    if (found) pick(...found)
    found = null
  })
  on(typed, 'blur', () => { found = null; say() })

  host.pick = text => pick(...read(text) ?? [])
  host.clear = () => { start = end = hover = null; paint(); save() }

  function load() {
    if (saving) return
    start = fromIso(from.value)
    end = to && start != null ? fromIso(to.value) : null
    if (end != null && end < start) end = null
    hover = null
    focus = start ?? Math.min(high(), Math.max(low(), today()))
    view = monthOf(focus)
    draw()
    say()
  }
  for (const input of [from, to]) if (input) watch(input, load)
  load()
}
