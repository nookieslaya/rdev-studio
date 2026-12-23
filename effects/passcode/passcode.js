import {make, icon, assign, send} from '../parts.js'

export function setup({host, field:input, on, put, watch, keep, animate}) {
  const length = input.maxLength > 0 ? input.maxLength : 6
  // Long codes read better in two or three groups.
  const group = length % 3 === 0 && length > 3 ? 3 : length > 6 && length % 4 === 0 ? 4 : 0
  const other = host.hasAttribute('letters') ? /[^\p{L}\d]/gu : /\D/g
  const slots = Array.from({length}, (_, i) => make('span', {class:'rd-slot', 'data-gap':group > 0 && (i + 1) % group === 0 && i + 1 < length}))
  const row = make('span', {class:'rd-slots', 'aria-hidden':'true'}, ...slots, make('span', {class:'rd-done'}, icon('check')))
  const status = make('p', {class:'rd-status', role:'status'})
  const locked = input.readOnly
  row.style.setProperty('--count', length)
  put(host, row, status)
  let old = '', state = ''

  function caret() {
    const here = document.activeElement === input && !state.match(/busy|done/) ? Math.min(input.selectionStart, length - 1) : -1
    const end = Math.max(here + 1, input.selectionEnd)
    slots.forEach((slot, i) => slot.toggleAttribute('data-here', here >= 0 && i >= here && i < end))
  }
  function paint() {
    const text = input.value
    slots.forEach((slot, i) => {
      if (text[i] === old[i]) return
      slot.replaceChildren(...(text[i] ? [make('b', {}, text[i])] : []))
      if (text[i]) animate(slot.firstChild, [{translate:'0 70%', opacity:0, filter:'blur(4px)'}, {}], 260, {delay:text.length - old.length > 1 ? i * 45 : 0, fill:'backwards'})
    })
    old = text
    host.toggleAttribute('data-disabled', input.disabled)
    caret()
  }
  function mark(next, message = '') {
    state = host.dataset.state = next
    if (!next) delete host.dataset.state
    status.textContent = message
    input.readOnly = locked || next === 'busy' || next === 'done'
    if (next === 'wrong') input.setAttribute('aria-invalid', 'true')
    else input.removeAttribute('aria-invalid')
    caret()
  }
  host.wait = message => mark('busy', message)
  host.done = message => mark('done', message)
  host.fail = message => {
    mark('wrong', message)
    animate(row, {translate:['0', '-9px', '8px', '-5px', '3px', '0']}, 380, {easing:'ease-out'})
    if (document.activeElement === input) input.select()
  }
  host.reset = () => { assign(input, ''); mark(''); paint() }

  // The same full code is reported once.
  let full = input.value.length === length && input.value
  on(input, 'input', () => {
    const clean = input.value.replace(other, '').slice(0, length)
    if (clean !== input.value) assign(input, clean)
    if (state === 'wrong') mark('')
    paint()
    const complete = clean.length === length
    if (complete && clean !== full) host.dispatchEvent(new CustomEvent('complete', {bubbles:true, detail:{code:clean}}))
    full = complete && clean
  })
  // Codes are often copied with spaces, which maxlength would cut.
  on(input, 'paste', event => {
    const text = event.clipboardData.getData('text').replace(other, '')
    if (!text || input.readOnly) return
    event.preventDefault()
    const next = input.value.slice(0, input.selectionStart) + text + input.value.slice(input.selectionEnd)
    assign(input, next.slice(0, length))
    input.setSelectionRange(length, length)
    send(input, 'input')
  })
  on(document, 'selectionchange', caret)
  for (const type of ['focus', 'blur', 'select', 'keyup', 'click']) on(input, type, caret)
  watch(input, () => { if (!input.value && state) mark(''); paint() })
  // The waiting pulse rests off screen.
  const seen = keep(new IntersectionObserver(entries => host.toggleAttribute('data-away', !entries.at(-1).isIntersecting)))
  seen.observe(host)
  paint()
  return () => {
    mark('')
    for (const name of ['data-away', 'data-disabled']) host.removeAttribute(name)
  }
}
