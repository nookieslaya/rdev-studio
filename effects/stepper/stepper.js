import {make, icon, assign, send, nameOf} from '../parts.js'

export function setup({host, field:input, on, word, put, watch, animate}) {
  const name = nameOf(input)
  const button = (sign, label) => make('button', {type:'button', 'aria-label':`${label}: ${name}`}, icon(sign))
  const less = button('minus', word('less-label', 'Less')), more = button('plus', word('more-label', 'More'))
  const reel = make('span', {class:'rd-reel', 'aria-hidden':'true'})
  put(host, less, reel, more)
  const low = () => input.min === '' ? -Infinity : +input.min
  const high = () => input.max === '' ? Infinity : +input.max
  const step = () => +input.step > 0 ? +input.step : 1
  const value = () => +input.value || 0
  const locked = () => input.disabled || input.readOnly
  // 0.1 + 0.2 stays 0.3.
  const tidy = number => +number.toFixed(Math.max(...[step(), low(), value()].map(n => String(n).split('.')[1]?.length ?? 0)))
  const digits = '0123456789'

  // Every digit is a strip that rolls to its place. Places are counted from the right.
  function roll() {
    host.removeAttribute('data-typing')
    const letters = [...String(value())].reverse()
    while (reel.children.length > letters.length) reel.firstChild.remove()
    letters.forEach((letter, i) => {
      const old = reel.children[reel.children.length - 1 - i]
      const rolls = digits.includes(letter)
      let cell = old
      if (!old || old.matches('.rd-digit') !== rolls) {
        cell = rolls ? make('span', {class:'rd-digit'}, make('span', {}, ...[...digits].map(n => make('i', {}, n)))) : make('span')
        if (old) old.replaceWith(cell)
        else {
          reel.prepend(cell)
          if (reel.children.length > 1) animate(cell, [{opacity:0, width:'0'}, {}], 220)
        }
      }
      if (rolls) cell.firstChild.style.translate = `0 ${-letter * 10}%`
      else cell.textContent = letter
    })
    for (const [button, end] of [[less, value() <= low()], [more, value() >= high()]]) {
      button.setAttribute('aria-disabled', end)
      button.disabled = locked()
    }
  }
  function change(next, final = true) {
    if (locked()) return false
    const wanted = tidy(Math.min(high(), Math.max(low(), next)))
    if (wanted === value()) {
      // The number leans against its limit and comes back.
      if (tidy(next) !== wanted) animate(reel, [{translate:'0'}, {translate:`${next > wanted ? 9 : -9}px`}, {translate:'0'}], 260, {easing:'ease-out'})
      return false
    }
    assign(input, wanted)
    send(input, ...(final ? ['input', 'change'] : ['input']))
    return true
  }

  const timers = new Set()
  for (const [button, sign] of [[less, -1], [more, 1]]) {
    let timer, held = false
    const stop = () => {
      clearTimeout(timer)
      timers.delete(timer)
      if (held && timer) send(input, 'change')
      timer = null
    }
    on(button, 'pointerdown', event => {
      if (event.button) return
      held = false
      let wait = 170
      const again = delay => { timers.delete(timer); timer = setTimeout(repeat, delay); timers.add(timer) }
      const repeat = () => {
        held = true
        if (document.hidden || !change(value() + sign * step(), false)) return
        wait = Math.max(45, wait * .9)
        again(wait)
      }
      again(420)
    })
    for (const type of ['pointerup', 'pointerleave', 'pointercancel']) on(button, type, stop)
    on(button, 'contextmenu', event => event.preventDefault())
    on(button, 'click', () => { if (!held) change(value() + sign * step()); held = false })
  }

  // Drag the number sideways to change it.
  let drag
  on(input, 'pointerdown', event => { if (!event.button && !locked()) drag = {x:event.clientX, value:value()} })
  on(input, 'pointermove', event => {
    if (!drag) return
    const far = event.clientX - drag.x
    if (!drag.moved && Math.abs(far) < 6) return
    if (!drag.moved) { drag.moved = true; input.setPointerCapture(event.pointerId); host.setAttribute('data-dragging', '') }
    change(drag.value + Math.round(far / 14) * step(), false)
  })
  const drop = () => {
    if (drag?.moved && drag.value !== value()) send(input, 'change')
    drag = null
    host.removeAttribute('data-dragging')
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) on(input, type, drop)

  on(input, 'beforeinput', () => host.setAttribute('data-typing', ''))
  on(input, 'keydown', event => {
    const jump = {ArrowUp:1, ArrowDown:-1, PageUp:10, PageDown:-10}[event.key]
    if (!jump) return
    event.preventDefault()
    change(value() + jump * step())
  })
  // A typed number moves to the nearest allowed one.
  function settle() {
    if (!host.hasAttribute('data-typing')) return
    const from = Number.isFinite(low()) ? low() : 0
    const near = tidy(Math.min(high(), Math.max(low(), from + Math.round((value() - from) / step()) * step())))
    host.removeAttribute('data-typing')
    if (String(near) !== input.value) { assign(input, near); send(input, 'input') }
    roll()
  }
  on(input, 'change', settle)
  on(input, 'blur', settle)
  watch(input, () => { if (!host.hasAttribute('data-typing')) roll() })
  host.add = amount => change(value() + amount)
  roll()
  return () => {
    for (const timer of timers) clearTimeout(timer)
    for (const name of ['data-typing', 'data-dragging']) host.removeAttribute(name)
  }
}
