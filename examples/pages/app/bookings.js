// Search and state work on the rows of the table. Confirming and cancelling can be undone. Save them on your server here.
export function connect(page) {
  const events = new AbortController(), {signal} = events
  const table = page.querySelector('rdev-table'), rows = [...table.querySelectorAll('tbody tr')], search = page.querySelector('#q')
  const states = page.querySelector('.find rdev-segment'), drawer = page.querySelector('.booking'), toast = page.querySelector('rdev-toast')
  let state = 'All', row
  const sift = () => {
    const words = search.value.trim().toLowerCase()
    for (const item of rows) item.hidden = !(state === 'All' || item.dataset.state === state) || !item.textContent.toLowerCase().includes(words)
    table.hidden = rows.every(item => item.hidden)
    page.querySelector('.desk > rdev-empty').hidden = !table.hidden
  }
  search.addEventListener('input', sift, {signal})
  states.addEventListener('change', event => { state = event.detail.value; sift() }, {signal})
  page.querySelector('.reset').addEventListener('click', () => {
    search.value = ''
    states.querySelector('button').click()
    sift()
  }, {signal})

  table.addEventListener('click', event => {
    const guest = event.target.closest('.guest')
    if (!guest) return
    row = guest.closest('tr')
    drawer.querySelector('h2').textContent = guest.textContent
    drawer.querySelector('dl').replaceChildren(...['Trip', 'Leaves', 'People', 'Price', 'State'].map((name, index) => {
      const line = document.createElement('div'), term = document.createElement('dt'), detail = document.createElement('dd')
      term.textContent = name
      detail.textContent = row.cells[index + 1].textContent
      line.append(term, detail)
      return line
    }))
    drawer.querySelector('.confirm').parentNode.hidden = row.dataset.state === 'Confirmed'
    drawer.querySelector('.cancel').parentNode.hidden = row.dataset.state === 'Cancelled'
    drawer.querySelector('[data-open-drawer]').click()
  }, {signal})

  const change = (next, tone, text) => () => {
    const item = row, label = item.querySelector('rdev-label'), before = [item.dataset.state, label.getAttribute('tone')]
    const set = (name, look) => {
      item.dataset.state = label.textContent = name
      label.setAttribute('tone', look)
      sift()
    }
    set(next, tone)
    drawer.querySelector('[data-close]').click()
    toast.show(text, 'Undo', () => set(...before))
  }
  drawer.querySelector('.confirm').addEventListener('click', change('Confirmed', 'good', 'Booking confirmed'), {signal})
  drawer.querySelector('.cancel').addEventListener('click', change('Cancelled', 'bad', 'Booking cancelled'), {signal})
  return () => events.abort()
}
