import { preserve } from '../button.js'
export function setup({ reduced, b, listen, on, cleanup, point, add, animate }) {
  preserve(b, cleanup, 'style')
  const original = b.style.transform
  let light = add('shine-light')
  function reset() {
    light.style.opacity = 0
    b.style.transform = original
  }
  listen('pointermove', (e) => {
    if (reduced.matches) return
    let [x, y] = point(e)
    light.style.opacity = 1
    light.style.left = x * 100 + '%'
    light.style.top = y * 100 + '%'
    b.style.transform =
      'perspective(600px) rotateX(' +
      (0.5 - y) * 9 +
      'deg) rotateY(' +
      (x - 0.5) * 8 +
      'deg)'
  })
  for (let t of ['pointerleave', 'pointercancel', 'blur']) listen(t, reset)
  listen('focus', () => {
    if (b.matches(':focus-visible'))
      animate(
        light,
        [
          { left: '0%', opacity: 0 },
          { opacity: 1 },
          { left: '100%', opacity: 0 },
        ],
        750,
      )
  })
  on(reduced, 'change', reset)

}
