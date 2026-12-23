// A solved problem leaves the list and its group turns ready. Undo brings both back. Save the change on your server here.
export function connect(page) {
  const events = new AbortController(), {signal} = events
  const todo = page.querySelector('.todo'), toast = page.querySelector('rdev-toast')
  todo.addEventListener('click', event => {
    const button = event.target.closest('.solve')
    if (!button) return
    const alert = button.closest('rdev-alert')
    const group = [...page.querySelectorAll('.groups li')].find(row => row.querySelector('strong').textContent === button.dataset.group)
    const label = group.querySelector('rdev-label'), before = [label.textContent, label.getAttribute('tone')]
    const set = (solved, text, tone) => {
      alert.hidden = solved
      label.textContent = text
      label.setAttribute('tone', tone)
      todo.hidden = [...todo.children].every(item => item.hidden)
    }
    set(true, 'Ready', 'good')
    toast.show(button.dataset.done, 'Undo', () => set(false, ...before))
  }, {signal})

  // The chart follows its table, so new numbers in the cells are enough.
  const nights = page.querySelector('.nights'), cells = [...nights.querySelectorAll('td')], sold = cells.map(cell => Number(cell.textContent))
  const nightPrice = 280
  nights.querySelector('rdev-segment').addEventListener('change', event => {
    const money = event.detail.value === 'money'
    cells.forEach((cell, index) => { cell.textContent = money ? '€' + (sold[index] * nightPrice).toLocaleString('en') : sold[index] })
    nights.querySelector('caption').textContent = money ? 'Income by month' : 'Nights sold by month'
    nights.querySelector('h2').textContent = money ? 'Income' : 'Nights sold'
  }, {signal})
  return () => events.abort()
}
