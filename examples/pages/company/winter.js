// Counts the price again after every change. Count it on your server too before you take money.
const extraNight = 180
export function connect(page, address = new URLSearchParams(location.search)) {
  const events = new AbortController(), form = page.querySelector('.book'), fields = form.elements
  const count = () => {
    const people = Number(fields.people.value) || 1, included = Number(form.dataset.nights)
    const nights = Math.round((new Date(fields.to.value) - new Date(fields.from.value)) / 864e5) || included
    const each = Number(form.dataset.cost) + Number(fields.room.value) + Math.max(0, nights - included) * extraNight
    form.querySelector('rdev-counter').setAttribute('value', people * each)
    form.querySelector('.sum > span').textContent = `for ${people} ${people > 1 ? 'people' : 'person'}, ${nights} ${nights > 1 ? 'nights' : 'night'}`
  }
  if (address.get('room') === 'own') fields.room[1].checked = true
  for (const type of ['input', 'change']) form.addEventListener(type, count, {signal:events.signal})
  count()
  return () => events.abort()
}
