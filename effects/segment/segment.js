import { preserve } from '../button.js'
export function setup({ host, on, cleanup, add, animate }) {
  let items = [...host.querySelectorAll('button')],
    selected =
      items.find(
        (i) => i.getAttribute('aria-pressed') === 'true' && !i.disabled,
      ) || items.find((i) => !i.disabled)
  if (!selected) return
  let pill = add('segment-pill', host)
  function layout() {
    Object.assign(pill.style, {
      left: selected.offsetLeft + 'px',
      top: selected.offsetTop + 'px',
      width: selected.offsetWidth + 'px',
      height: selected.offsetHeight + 'px',
    })
  }
  function select(item, emit = true) {
    let prev = selected
    selected = item
    items.forEach((i) => i.setAttribute('aria-pressed', String(i === item)))
    layout()
    if (emit && prev !== item) {
      animate(
        pill,
        {
          transform: [
            'translateX(' + (prev.offsetLeft - item.offsetLeft) + 'px)',
            'translateX(' +
              (prev.offsetLeft - item.offsetLeft) * 0.42 +
              'px) scaleX(1.22)',
            'none',
          ],
        },
        330,
      )
      host.dispatchEvent(
        new CustomEvent('change', {
          bubbles: true,
          detail: { value: item.value || item.textContent.trim() },
        }),
      )
    }
  }

  let observer = new ResizeObserver(layout)
  observer.observe(host)
  items.forEach((item) => {
    preserve(item, cleanup, 'aria-pressed')
    observer.observe(item)
    on(item, 'click', () => select(item))
    on(item, 'keydown', (e) => {
      let dir = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: 1, ArrowUp: -1 }[
        e.key
      ]
      if (!dir) return
      e.preventDefault()
      let list = items.filter((i) => !i.disabled),
        next = list[(list.indexOf(item) + dir + list.length) % list.length]
      next.focus()
      select(next)
    })
  })
  select(selected, false)
  cleanup(() => observer.disconnect())
}
