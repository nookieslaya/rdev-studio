import {numberSetting} from '../motion.js'

export function connectFold(host) {
  const controller = new AbortController()
  const {signal} = controller
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = (v,a,b) => Math.min(b, Math.max(a,v))
  const num = numberSetting(host)

  const flaps = []
  let frame = 0, last = 0
  const rest = f => {
    f.p = f.goal; f.v = 0; f.full = 0
    f.body.style.cssText = f.body.firstElementChild.style.cssText = ''
    if (!f.goal) f.details.open = false
  }
  const tick = now => {
    frame = 0
    const dt = Math.min(32, last ? now - last : 16) / 1000 * num('speed',1,.5,2)
    last = now
    let busy = false
    for (const f of flaps) {
      if (f.p === f.goal && !f.v) continue
      for (let i = 0; i < 4; i++) { f.v += ((f.goal - f.p) * (f.goal ? 170 : 260) - f.v * (f.goal ? 21 : 33)) * dt / 4; f.p += f.v * dt / 4 }
      if (!f.goal) f.flap *= Math.exp(-dt * 18)
      if (still.matches || (Math.abs(f.goal - f.p) < .0001 && Math.abs(f.v) < .03) || (!f.goal && f.p <= 0)) { rest(f); continue }
      busy = true
      const inner = f.body.firstElementChild, p = clamp(f.p, 0, 1), angle = (1 - p) * 90 * f.flap, flat = 1 - f.flap
      f.full = inner.offsetHeight
      f.body.style.cssText = `overflow:hidden;padding-block:0;height:${f.full * (f.flap * Math.cos((1 - p) * Math.PI / 2) + flat * p)}px`
      inner.style.transform = `translateY(${-(1 - p) * flat * 18}px) perspective(1400px) rotateX(${-angle}deg)`
      inner.style.opacity = 1 - flat * Math.min(1, (1 - p) * 1.5)
      inner.style.setProperty('--fold-shade', angle / 90)
    }
    if (busy) frame = requestAnimationFrame(tick); else last = 0
  }
  const turn = (f, goal) => {
    if (goal && !f.p) f.flap = 1
    if (!goal && !f.p) {
      f.goal = 0
      f.details.removeAttribute('data-open')
      rest(f)
      return
    }
    f.goal = goal
    if (goal && !f.details.open) {
      f.body.style.cssText = 'height:0;overflow:hidden'
      f.details.open = true
    }
    f.details.toggleAttribute('data-open', !!goal); frame ||= requestAnimationFrame(tick)
  }
  function add(details) {
    const summary = details.querySelector(':scope > summary')
    if (!summary) return
    const body = document.createElement('div'), inner = document.createElement('div')
    while (summary.nextSibling) inner.append(summary.nextSibling)
    body.append(inner)
    summary.after(body)
    const own = new AbortController(), open = +details.open
    const f = {details, body, own, p:open, v:0, flap:0, goal:open}
    flaps.push(f)
    details.toggleAttribute('data-open', details.open)
    details.addEventListener('toggle', () => {
      if (details.open === !!f.goal || (!f.goal && f.p && details.open)) return
      f.goal = +details.open
      details.toggleAttribute('data-open', !!f.goal)
      rest(f)
    }, {signal:own.signal})
    summary.addEventListener('click', e => {
      if (e.target.closest('a,button,input')) return
      e.preventDefault()
      const goal = f.goal ? 0 : 1
      if (goal && !host.hasAttribute('multiple')) flaps.forEach(o => o !== f && o.goal && turn(o, 0))
      turn(f, goal)
    }, {signal:own.signal})
  }
  function remove(f) {
    f.own.abort()
    rest(f)
    f.body.replaceWith(...f.body.firstChild.childNodes)
    f.details.removeAttribute('data-open')
    flaps.splice(flaps.indexOf(f), 1)
  }
  const collect = () => {
    flaps.filter(f => f.details.parentNode !== host).forEach(remove)
    for (const child of host.children) if (child.matches('details') && !flaps.some(f => f.details === child)) add(child)
  }
  collect()
  const list = new MutationObserver(collect)
  list.observe(host, {childList:true})
  const finish = () => {
    cancelAnimationFrame(frame)
    frame = last = 0
    flaps.forEach(rest)
  }
  const io = new IntersectionObserver(entries => {
    if (!entries.at(-1).isIntersecting && frame) finish()
  })
  io.observe(host)
  document.addEventListener('visibilitychange', () => document.hidden && finish(), {signal})
  still.addEventListener('change', finish, {signal})
  signal.onabort = () => {
    cancelAnimationFrame(frame)
    io.disconnect()
    list.disconnect()
    ;[...flaps].forEach(remove)
  }
  return () => controller.abort()
}
