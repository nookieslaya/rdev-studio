// Programme: each <tbody> is one week. The switch writes the chosen one into the first, row by row.
export function connectFeatures(host) {
  const choice = host.querySelector('rdev-segment'), table = host.querySelector('rdev-table table')
  if (!choice || !table || table.tBodies.length < 2) return
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), body = table.tBodies[0], count = body.rows.length
  const weeks = [...table.tBodies].map(week => [...week.rows].map(row => row.cloneNode(true)))
  let timers = [], shown = 0

  const write = (row, next) => [...next.cells].forEach((cell, i) => {
    const old = row.cells[i], label = old?.querySelector('rdev-label'), other = cell.querySelector('rdev-label')
    if (!old) return
    // A label stays the same element, so in the Flap look it turns over.
    if (!label || !other) return old.replaceChildren(...cell.cloneNode(true).childNodes)
    label.textContent = other.textContent
    other.hasAttribute('tone') ? label.setAttribute('tone', other.getAttribute('tone')) : label.removeAttribute('tone')
  })
  function show(index, wait) {
    timers.forEach(clearTimeout)
    timers = []
    shown = index
    const week = weeks[index]
    while (body.rows.length > Math.max(week.length, count)) body.rows[body.rows.length - 1].remove()
    ;[...body.rows].forEach((row, r) => { row.hidden = r >= week.length })
    week.forEach((next, r) => {
      const row = body.rows[r]
      if (!row) body.append(next.cloneNode(true))
      else if (wait) timers.push(setTimeout(write, r * 70, row, next))
      else write(row, next)
    })
  }
  const follow = () => {
    const index = [...choice.querySelectorAll('button')].findIndex(button => button.getAttribute('aria-pressed') === 'true')
    if (weeks[index] && index !== shown) show(index, !calm.matches)
  }
  choice.addEventListener('change', follow)
  return () => { choice.removeEventListener('change', follow); if (shown) show(0) }
}
