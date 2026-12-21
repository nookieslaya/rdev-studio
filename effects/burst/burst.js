import { svg, preserve } from '../button.js'
export function setup({ cleanup, reduced, host, b, listen, add, animate }) {
  preserve(b, cleanup, 'aria-pressed')
  let paths = {
    spark: 'M11 1h2l2 20H9Z',
    dot: 'M12 3a9 9 0 1 1-.01 0Z',
    star: 'M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z',
  }
  let path = paths[host.getAttribute('shape')]
  if (typeof path !== 'string') path = paths.spark
  let pool = Array.from({ length: 14 }, () => {
    let p = add('burst-bit', host)
    p.innerHTML = svg(path)
    return p
  })
  listen('click', () => {
    if (b.hasAttribute('aria-pressed')) {
      let on = b.getAttribute('aria-pressed') !== 'true'
      b.setAttribute('aria-pressed', on)
      if (!on) return
      animate(b.querySelector('svg') || b, { scale: [0.7, 1.25, 1] }, 320)
    }
    if (reduced.matches) return
    pool.forEach((p, i) => {
      let a = (i * 2 * Math.PI) / pool.length,
        r = 50 + Math.random() * 45
      animate(
        p,
        Array.from({ length: 16 }, (_, j) => {
          let t = j / 15,
            d = t * (2 - t) * r
          return {
            transform:
              'translate(' +
              Math.sin(a) * d +
              'px,' +
              (Math.cos(a) * d + 85 * t * t - 40 * t) +
              'px) rotate(' +
              (a + 3 * t) +
              'rad)',
            opacity: Math.min(1, 3 - 3 * t),
          }
        }),
        700,
        { easing: 'linear' },
      )
    })
  })
}
