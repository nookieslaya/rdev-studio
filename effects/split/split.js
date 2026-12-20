import {numberSetting} from '../motion.js'

export function connectSplit(host) {
  const controller = new AbortController()
  const {signal} = controller
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = (v,a,b) => Math.min(b, Math.max(a,v))
  const num = numberSetting(host)

  const top = host.children[1]
  if (!top) return
  const originalClip = top.style.clipPath
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), line = document.createElementNS(svg.namespaceURI, 'path')
  svg.append(line); svg.setAttribute('aria-hidden', 'true')
  const knob = document.createElement('i'); knob.setAttribute('aria-hidden', 'true'); knob.innerHTML = '<svg viewBox="0 0 24 24"><path d="m9 6-6 6 6 6M15 6l6 6-6 6"/></svg>'
  const input = Object.assign(document.createElement('input'), {type: 'range', min: 0, max: 100, value: num('value',50,0,100)})
  input.setAttribute('aria-label', host.getAttribute('label') || 'Compare')
  host.append(svg, knob, input)
  let goal = input.value / 100, x = goal, speed = 0, bow = 0, bowSpeed = 0, y = .5, frame = 0, last = 0, held = false
  const rtl = () => getComputedStyle(host).direction === 'rtl'
  const physical = v => rtl() ? 1-v : v
  const paint = () => {
    const w = host.clientWidth, h = host.clientHeight, at = physical(x) * w, edge = rtl() ? -1 : w+1, curve = bow * num("bend",1,0,1) * (rtl() ? -1 : 1), points = []
    for (let i = 0; i <= 28; i++) {
      const t = i / 28, peak = t < y ? t / (y || 1) : (1 - t) / (1 - y || 1)
      points.push([clamp(at + curve * Math.sin(peak * Math.PI / 2) ** 2, -1, w + 1), t * h])
    }
    top.style.clipPath = `polygon(${points.map(([a, b]) => `${a.toFixed(1)}px ${b.toFixed(1)}px`).join()},${edge}px ${h}px,${edge}px 0)`
    line.setAttribute('d', 'M' + points.map(p => p.map(v => v.toFixed(1))).join('L'))
    knob.style.transform = `translate(${at + curve}px, ${y * h}px) translate(-50%, -50%)`
    host.style.setProperty('--split', x)
  }
  const tick = now => {
    frame = 0
    const dt = Math.min(32, last ? now - last : 16) / 1000, w = host.clientWidth
    last = now
    const before = x
    if (still.matches || document.hidden) { x = goal; bow = bowSpeed = 0 } else {
      for (let i = 0; i < 4; i++) {
        const s = dt / 4
        speed += ((goal - x) * 320 - speed * 34) * s; x += speed * s
        bowSpeed += (-bow * 260 - bowSpeed * 11 + clamp(speed * w, -2400, 2400) * 13) * s; bow += bowSpeed * s
      }
      bow = clamp(bow, -110, 110)
    }
    paint()
    if (Math.abs(goal - x) + Math.abs(x - before) > .0004 || Math.abs(bow) + Math.abs(bowSpeed) / 20 > .15) run()
    else { x = goal; speed = bow = bowSpeed = last = 0; paint() }
  }
  let visible = true
  const run = () => {
    if (visible && !document.hidden && !still.matches) {
      frame ||= requestAnimationFrame(tick)
      return
    }
    cancelAnimationFrame(frame)
    frame = speed = bow = bowSpeed = last = 0
    x = goal
    paint()
  }
  const io = new IntersectionObserver(entries => {
    visible = entries.at(-1).isIntersecting
    if (!visible) run()
  })
  io.observe(host)
  document.addEventListener('visibilitychange', run, {signal})
  const set = e => {
    const r = host.getBoundingClientRect()
    goal = physical(clamp((e.clientX - r.left) / r.width, 0, 1)); y = clamp((e.clientY - r.top) / r.height, .12, .88)
    input.value = goal * 100; goal = input.value / 100; run()
  }
  host.addEventListener('pointerdown', e => { if (e.button) return; held = true; host.setPointerCapture(e.pointerId); set(e); e.preventDefault(); input.focus({focusVisible: false, preventScroll: true}) }, {signal})
  host.addEventListener('pointermove', e => held && set(e), {signal})
  const change = () => {
    host.setAttribute('value', input.value)
    host.dispatchEvent(new CustomEvent('change', {bubbles:true, detail:{value:+input.value}}))
  }
  input.addEventListener('change', e => { e.stopPropagation(); change() }, {signal})
  host.addEventListener('pointerup', () => held && change(), {signal})
  still.addEventListener('change', run, {signal})
  const observer = new MutationObserver(records => {
    input.setAttribute('aria-label', host.getAttribute('label') || 'Compare')
    if (records.some(r => r.attributeName === 'value')) {
      input.value = num('value',50,0,100)
      goal = input.value / 100
    }
    run()
  })
  observer.observe(host,{attributes:true,attributeFilter:['value','bend','label']})
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) host.addEventListener(name, () => held = false, {signal})
  // Safari ignores the direction of the page here.
  input.addEventListener('keydown', e => {
    if (!rtl() || !['ArrowLeft','ArrowRight'].includes(e.key)) return
    e.preventDefault()
    input.value = +input.value + (e.key === 'ArrowLeft' ? 1 : -1)
    goal = input.value / 100
    run()
    change()
  }, {signal})
  input.addEventListener('input', () => { goal = input.value / 100; run() }, {signal})
  const ro = new ResizeObserver(paint); ro.observe(host)
  signal.onabort = () => {
    observer.disconnect()
    io.disconnect()
    ro.disconnect()
    cancelAnimationFrame(frame)
    svg.remove()
    knob.remove()
    input.remove()
    top.style.clipPath = originalClip
    host.style.removeProperty('--split')
  }
  return () => controller.abort()
}
