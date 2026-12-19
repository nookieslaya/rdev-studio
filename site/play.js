const reduced = matchMedia('(prefers-reduced-motion: reduce)')

// Show an effect without a visitor's pointer by sending it one pass of pointer events.
// Returns a function that stops the pass. A real pointer stops it as well.
export function play(element, {duration = 2200} = {}) {
  if (reduced.matches || !element?.isConnected) return () => {}
  // Some effects listen on a control inside their shadow root.
  const target = element.shadowRoot?.querySelector('button, input') ?? element
  let frame = 0
  let done = false
  const send = (node, type, x = 0, y = 0) => {
    const event = new PointerEvent(type, {clientX:x, clientY:y, pointerType:'mouse', isPrimary:true, bubbles:true, composed:true})
    event.demo = true
    node.dispatchEvent(event)
  }
  const under = x => element.localName === 'rdev-seam'
    ? [...element.children].find(child => { const r = child.getBoundingClientRect(); return x >= r.left && x <= r.right }) ?? element
    : target
  function stop() {
    if (done) return
    done = true
    cancelAnimationFrame(frame)
    element.removeEventListener('pointerenter', takeOver)
    if (element.localName === 'rdev-press') element.dispatchEvent(new KeyboardEvent('keyup', {key:' '}))
    else send(target, 'pointerleave')
  }
  function takeOver(event) {
    if (event.demo) return
    done = true
    cancelAnimationFrame(frame)
    element.removeEventListener('pointerenter', takeOver)
  }
  element.addEventListener('pointerenter', takeOver)
  if (element.localName === 'rdev-press') element.dispatchEvent(new KeyboardEvent('keydown', {key:' ', cancelable:true}))
  let start
  function step(now) {
    const r = element.getBoundingClientRect()
    const first = start === undefined
    start ??= now
    const t = (now - start) / duration
    if (t >= 1 || !element.isConnected) { stop(); return }
    const x = r.left + r.width * (.5 - Math.cos(t * Math.PI * 1.6) * .42)
    const y = r.top + r.height * (.45 + Math.sin(t * Math.PI * 2) * .3)
    if (element.localName !== 'rdev-press') {
      if (first) send(target, 'pointerenter', x, y)
      send(under(x), 'pointermove', x, y)
    }
    frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
  return stop
}
