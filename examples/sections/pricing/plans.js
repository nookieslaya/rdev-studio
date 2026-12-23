// The prices for both kinds of room are in the page. The switch picks one.
export function connect(section) {
  const rooms = section.querySelector('rdev-segment')
  const show = event => {
    for (const price of section.querySelectorAll('rdev-counter')) price.setAttribute('value', price.dataset[event.detail.value])
  }
  rooms.addEventListener('change', show)
  return () => rooms.removeEventListener('change', show)
}
