import { preserve } from '../button.js'
export function setup({ b, cleanup, point, add, animate, press }) {
  preserve(b, cleanup, 'class')
  let ring = add('press-ring'),
    spring
  press(
    (e) => {
      spring?.cancel()
      let [x, y] = point(e)
      ring.style.left = x * 100 + '%'
      ring.style.top = y * 100 + '%'
      b.classList.add('pressed')
      animate(
        ring,
        [
          { scale: 0, opacity: 0.6 },
          { scale: 1, opacity: 0 },
        ],
        650,
      )
    },
    () => {
      b.classList.remove('pressed')
      spring = animate(
        b,
        {
          transform: [
            'scale(1.05,.86)',
            'scale(.96,1.08)',
            'scale(1.02,.98)',
            'scale(1)',
          ],
        },
        380,
      )
    },
  )
}
