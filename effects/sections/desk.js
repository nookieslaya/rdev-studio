// The numbers of the chart as they were before Income changed them.
const counts = new WeakMap()

// Tonight: a solved problem leaves the list and its group turns ready. Undo brings both back.
function tonight(host, signal) {
  const main = host.querySelector('main'), todo = main.querySelector('rdev-alert')?.parentNode, toast = host.querySelector('rdev-toast')
  todo?.addEventListener('click', event => {
    const button = event.target.closest('[data-group]')
    if (!button) return
    const alert = button.closest('rdev-alert'), label = [...main.querySelectorAll('ol > li')].find(row => row.querySelector('strong').textContent === button.dataset.group)?.querySelector('rdev-label')
    if (!label) return
    const before = [label.textContent, label.getAttribute('tone')]
    const set = (solved, text, tone) => {
      alert.hidden = solved
      label.textContent = text
      label.setAttribute('tone', tone)
      todo.hidden = [...todo.children].every(item => item.hidden)
    }
    set(true, 'Ready', 'good')
    toast?.show(button.dataset.done, 'Undo', () => set(false, ...before))
  }, {signal})

  // The chart follows its table, so new numbers in the cells are enough. `data-price` is the price of one night.
  const sales = main.querySelector(':scope > section')
  if (!sales) return
  const cells = [...sales.querySelectorAll('td')], price = Number(sales.dataset.price) || 0
  const seen = counts.has(cells[0])
  for (const cell of cells) if (!counts.has(cell)) counts.set(cell, Number(cell.textContent))
  const show = money => {
    for (const cell of cells) cell.textContent = money ? '€' + (counts.get(cell) * price).toLocaleString('en') : counts.get(cell)
    sales.querySelector('caption').textContent = money ? 'Income by month' : 'Nights sold by month'
    sales.querySelector('h2').textContent = money ? 'Income' : 'Nights sold'
  }
  // Put back into the page, the switch returns to its first choice.
  if (seen) show(false)
  sales.querySelector('rdev-segment')?.addEventListener('change', event => show(event.detail.value === 'money'), {signal})
}

// Bookings: search and state work on the rows of the table. Confirming and cancelling can be undone.
function bookings(host, signal) {
  const main = host.querySelector('main'), table = main.querySelector('rdev-table'), rows = [...table.querySelectorAll('tbody tr')]
  const search = main.querySelector('form input'), states = main.querySelector('form rdev-segment'), nothing = main.querySelector(':scope > rdev-empty')
  const drawer = main.querySelector('rdev-drawer'), toast = host.querySelector('rdev-toast')
  // Put back into the page, the switch returns to its first choice.
  let state = states.querySelector('[aria-pressed=true]')?.value ?? 'All', row
  const sift = () => {
    const words = search.value.trim().toLowerCase()
    for (const item of rows) item.hidden = !(state === 'All' || item.dataset.state === state) || !item.textContent.toLowerCase().includes(words)
    table.hidden = rows.every(item => item.hidden)
    nothing.hidden = !table.hidden
  }
  search.addEventListener('input', sift, {signal})
  states.addEventListener('change', event => { state = event.detail.value; sift() }, {signal})
  nothing.querySelector('button').addEventListener('click', () => {
    search.value = ''
    states.querySelector('button').click()
    sift()
  }, {signal})

  sift()

  const answers = [...drawer.querySelectorAll('[data-done]')]
  table.addEventListener('click', event => {
    const guest = event.target.closest('tbody th > button')
    if (!guest) return
    row = guest.closest('tr')
    drawer.querySelector('h2').textContent = guest.textContent
    const heads = [...table.querySelectorAll('thead th')].slice(1)
    drawer.querySelector('dl').replaceChildren(...heads.map((head, index) => {
      const line = document.createElement('div'), term = document.createElement('dt'), detail = document.createElement('dd')
      term.textContent = head.textContent.trim()
      detail.textContent = row.cells[index + 1].textContent
      line.append(term, detail)
      return line
    }))
    for (const answer of answers) answer.parentNode.hidden = row.dataset.state === answer.value
    drawer.querySelector('[data-open-drawer]').click()
  }, {signal})

  for (const answer of answers) answer.addEventListener('click', () => {
    const item = row, label = item.querySelector('rdev-label'), before = [item.dataset.state, label.getAttribute('tone')]
    const set = (name, look) => {
      item.dataset.state = label.textContent = name
      label.setAttribute('tone', look)
      sift()
    }
    set(answer.value, answer.value === 'Cancelled' ? 'bad' : 'good')
    drawer.querySelector('[data-close]').click()
    toast?.show(answer.dataset.done, 'Undo', () => set(...before))
  }, {signal})
}

// Settings: `data-done` of the form is the message. Listen to `submit` too and send the form to your server.
function settings(host, signal) {
  const form = host.querySelector('main > form')
  form?.addEventListener('submit', event => {
    event.preventDefault()
    host.querySelector('rdev-toast')?.show(form.dataset.done ?? 'Saved')
  }, {signal})
}

export function connectDesk(host) {
  const events = new AbortController()
  ;({tonight, bookings, settings})[host.getAttribute('layout')]?.(host, events.signal)
  return () => events.abort()
}
