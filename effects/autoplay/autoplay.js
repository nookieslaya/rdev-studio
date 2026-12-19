const ease = t => t*t*(3-2*t)
const between = (a,b,t) => a+(b-a)*t

export function connectAutoplay(host, pointer) {
  const events = new AbortController()
  const options = {signal:events.signal}
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const pointers = new Set()
  const turns = new WeakMap()
  let visible, focused = host.matches(':focus-within'), resume = 0
  let frame, timer, index = 0, input, start, from, to, origin, point, travel, drag

  function select(now) {
    const ranges = [...host.querySelectorAll('input[type=range]:enabled')].filter(el => el.offsetWidth)
    if (!ranges.length) { timer = setTimeout(sync, 500); return }
    input = ranges[index++ % ranges.length]
    from = input.valueAsNumber
    const min = Number(input.min || 0), max = Number(input.max || 100)
    const targets = input.dataset.autoplay?.trim().split(/\s+/).map(Number).filter(Number.isFinite) || []
    let turn = turns.get(input) || 0
    to = from
    for (let i=0; i<targets.length && Math.abs(to-from)<(max-min)*.1; i++) {
      to = Math.max(min, Math.min(max, targets[turn++ % targets.length]))
    }
    turns.set(input, turn)
    if (Math.abs(to-from)<(max-min)*.1) to = between(min,max,from < (min+max)/2 ? .85 : .15)
    start = now
    travel = 600+Math.random()*300
    drag = 700+Math.random()*300
    origin = point || {x:host.clientWidth*.55, y:host.clientHeight*.5}
    pointer.hidden = false
  }

  function tick(now) {
    if (!input) select(now)
    if (!input) return
    if (!host.contains(input) || !input.offsetWidth || input.disabled) return sync()
    const elapsed = now-start
    const progress = Math.min(1, elapsed/travel)
    const t = ease(progress)
    const held = elapsed >= travel+120 && elapsed < travel+drag+230
    pointer.classList.toggle('pressed', held)
    if (held) {
      // Let the browser snap each sample to the range's own step.
      const before = input.value
      input.value = between(from,to,ease(Math.min(1,(elapsed-travel-120)/drag)))
      if (before !== input.value) input.dispatchEvent(new Event('input', {bubbles:true}))
      if (pointer.hidden) return
    }
    const box = input.getBoundingClientRect()
    const area = host.getBoundingClientRect()
    const style = getComputedStyle(input)
    const thumb = parseFloat(style.getPropertyValue('--thumb-size')) || 16
    const min = Number(input.min || 0)
    const fraction = (input.valueAsNumber-min)/(Number(input.max || 100)-min || 1)
    const x = box.left-area.left-host.clientLeft+thumb/2+(box.width-thumb)*(style.direction === 'rtl' ? 1-fraction : fraction)
    const y = box.top-area.top-host.clientTop+box.height/2
    point = {x:between(origin.x,x,t), y:between(origin.y,y,t)-22*Math.sin(Math.PI*t)}
    pointer.style.transform = `translate(${point.x-2}px,${point.y-2}px)`
    if (elapsed > travel+drag+540) input = null
    frame = requestAnimationFrame(tick)
  }

  function sync() {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    pointer.hidden = true
    input = point = null
    if (!visible || document.hidden || motion.matches || focused || pointers.size) return
    const wait = resume-performance.now()
    if (wait > 0) timer = setTimeout(sync, wait)
    else frame = requestAnimationFrame(tick)
  }
  function release() { resume = performance.now()+4000; sync() }
  function enter(event) { pointers.add(event.pointerId); sync() }
  function leave(event) { if (pointers.delete(event.pointerId)) release() }
  host.addEventListener('pointerenter', enter, options)
  host.addEventListener('pointerdown', enter, options)
  host.addEventListener('pointerleave', leave, options)
  host.addEventListener('pointercancel', leave, options)
  host.addEventListener('pointerup', event => { if (event.pointerType === 'touch') leave(event) }, options)
  host.addEventListener('focusin', () => { focused = true; sync() }, options)
  host.addEventListener('focusout', () => { focused = false; release() }, options)
  document.addEventListener('visibilitychange', sync, options)
  motion.addEventListener('change', sync, options)
  const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
  view.observe(host)
  return () => {
    visible = false
    sync()
    view.disconnect()
    events.abort()
  }
}
