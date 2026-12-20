import { layout } from '../layout.js'

export function connectBento(host) {
  return layout(host, ['open'], ({ set, num, live, listen, top, height, scroll }) => {
    const tiles = [...host.children]
    let current,
      user = false,
      animations = []
    const finish = () => {
      animations.forEach((a) => a.cancel())
      animations = []
    }
    function select(index) {
      host.open = index
      change(index >= 0)
      host.dispatchEvent(new CustomEvent('change', { detail: { index }, bubbles: true }))
    }
    tiles.forEach((tile, i) =>
      listen(tile.querySelector('button'), 'click', () => select(current === tile ? -1 : i)),
    )
    listen(document, 'keydown', (e) => {
      if (
        e.key === 'Escape' &&
        current &&
        !e.defaultPrevented &&
        (user || host.matches(':focus-within')) &&
        !document.querySelector('dialog[open]')
      )
        select(-1)
    })
    function change(byUser = false) {
      const next = tiles[host.open] || null
      if (current === next) return
      user = byUser
      const initial = current === undefined
      const groups = tiles.map((tile) => [tile, ...tile.querySelectorAll('img,b i,button span')])
      const measure = () => groups.map((group) => group.map((el) => el.getBoundingClientRect()))
      const before = measure()
      finish()
      current = next
      tiles.forEach((t) => {
        set(t, 'grown', t === next ? '' : null)
        set(t.querySelector('button'), 'aria-expanded', String(t === next))
      })
      const after = measure()
      const duration = live() && !initial ? num('duration', 480, 0, 2000) : 0
      if (next && user) {
        const y = top(next),
          limit = height() - 72
        scroll(y < 0 || next.offsetHeight > limit ? y : Math.max(0, y + next.offsetHeight - limit))
      }
      if (!duration) return
      groups.forEach((group, i) => {
        const start = before[i][0],
          end = after[i][0]
        const sx = start.width / end.width,
          sy = start.height / end.height
        group.forEach((el, j) => {
          // Child transforms are relative to the already scaled tile.
          const a = before[i][j],
            b = after[i][j]
          const x = j ? (a.x - start.x) / sx - (b.x - end.x) : a.x - b.x
          const y = j ? (a.y - start.y) / sy - (b.y - end.y) : a.y - b.y
          const w = j ? a.width / b.width / sx : sx
          const h = j ? a.height / b.height / sy : sy
          if (![x, y, w, h].every(Number.isFinite)) return
          animations.push(
            el.animate(
              [
                {
                  transformOrigin: '0 0',
                  transform: 'translate(' + x + 'px,' + y + 'px) scale(' + w + ',' + h + ')',
                },
                { transformOrigin: '0 0', transform: 'none' },
              ],
              { duration, easing: 'cubic-bezier(.2,.7,.2,1)' },
            ),
          )
        })
      })
    }
    return { size: change, finish, clean: finish }
  })
}
