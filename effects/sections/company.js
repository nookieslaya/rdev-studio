// The room picked in the prices goes along in the address of a trip: weekend.html?room=own#book
function home(host, signal) {
  const follow = room => {
    for (const link of host.querySelectorAll('rdev-pricing article a'))
      link.setAttribute('href', link.getAttribute('href').replace(/(\?.*)?#/, room && room !== 'shared' ? `?room=${room}#` : '#'))
  }
  host.addEventListener('change', event => { if (event.target.matches('rdev-pricing rdev-segment')) follow(event.detail?.value) }, {signal})
  // Put back into the page, the switch returns to its first choice.
  follow(host.querySelector('rdev-pricing rdev-segment [aria-pressed=true]')?.value)
}

// Counts the price again after every change. `data-cost` buys `data-nights` for one person, `data-night` is one more night.
function trip(host, signal, address) {
  const form = host.querySelector('form'), total = form?.querySelector('p rdev-counter')
  if (!total) return
  const fields = form.elements, data = form.dataset
  const count = () => {
    const people = Number(fields.people?.value) || 1, included = Number(data.nights) || 1
    const nights = Math.round((new Date(fields.to?.value) - new Date(fields.from?.value)) / 864e5) || included
    const each = (Number(data.cost) || 0) + (Number(fields.room?.value) || 0) + Math.max(0, nights - included) * (Number(data.night) || 0)
    total.setAttribute('value', people * each)
    const text = total.nextElementSibling
    if (text) text.textContent = `for ${people} ${people > 1 ? 'people' : 'person'}, ${nights} ${nights > 1 ? 'nights' : 'night'}`
  }
  const own = address.get('room') === 'own' && [...form.querySelectorAll('[name=room]')].find(room => Number(room.value))
  if (own) own.checked = true
  for (const type of ['input', 'change']) form.addEventListener(type, count, {signal})
  count()
}

// A link to a field, such as #phone, moves the focus there too.
function contact(host, signal) {
  host.addEventListener('click', event => {
    const id = event.target.closest?.('a[href^="#"]')?.getAttribute('href').slice(1)
    const field = id && host.querySelector('#' + CSS.escape(id))
    if (!field?.matches('input, select, textarea')) return
    event.preventDefault()
    field.focus()
  }, {signal})
}

export function connectCompany(host) {
  const events = new AbortController(), address = new URLSearchParams(host.dataset.address ?? location.search)
  ;({home, trip, contact})[host.getAttribute('layout')]?.(host, events.signal, address)
  return () => events.abort()
}
