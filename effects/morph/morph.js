import { svg, preserve } from '../button.js'
export function setup({ cleanup, host, b, listen, add }) {
  preserve(b, cleanup, 'aria-pressed', 'aria-expanded')
  let icon = host.getAttribute('icon')
  if (!['plus', 'play', 'menu'].includes(icon)) icon = 'menu'
  let attr = icon === 'menu' ? 'aria-expanded' : 'aria-pressed'
  let mark = add('morph-' + icon)
  mark.innerHTML = svg('M3 12H21')
  let drawing = mark.firstChild
  drawing.append(drawing.firstChild.cloneNode(), drawing.firstChild.cloneNode())
  function render(active) {
    for (let a of ['aria-expanded', 'aria-pressed'])
      if (a === attr || b.hasAttribute(a)) b.setAttribute(a, String(active))
    mark.classList.toggle('active', active)
  }
  render(b.getAttribute(attr) === 'true')
  listen('click', () => render(b.getAttribute(attr) !== 'true'))
}
