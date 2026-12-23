// The photo wipes in with each trip, and the button leads to the trip on show. The room picked in the prices goes along in the address.
export function connect(page) {
  const events = new AbortController(), {signal} = events
  const trips = page.querySelector('.night rdev-tabs'), rooms = page.querySelector('.plans rdev-segment')
  trips.addEventListener('change', () => {
    const places = [...trips.querySelectorAll('.place')], at = places.findIndex(place => !place.hidden)
    places[at].querySelector('rdev-reveal').play()
    page.querySelector('.over a').href = ['lights.html', 'weekend.html', 'winter.html'][at]
  }, {signal})
  rooms.addEventListener('change', event => {
    const room = event.detail.value
    for (const price of page.querySelectorAll('.plans rdev-counter')) price.setAttribute('value', price.dataset[room])
    for (const link of page.querySelectorAll('.plans article a')) link.setAttribute('href', link.getAttribute('href').replace(/(\?.*)?#/, room === 'own' ? '?room=own#' : '#'))
  }, {signal})
  return () => events.abort()
}
