// Pick a night: the photo wipes in each time another place is chosen.
// A `data-href` on the buttons of the places also moves the large button below the heading.
export function connectHeroes(host) {
  return host.querySelector('rdev-board') ? board(host) : night(host)
}

// Board: the switch below turns the plates to the slide in the same place and shows its line of text.
function board(host) {
  const plates = host.querySelector('rdev-board'), choice = host.querySelector('rdev-segment'), notes = host.querySelectorAll('[aria-live] > *')
  if (!choice) return
  const follow = () => {
    const index = [...choice.querySelectorAll('button')].findIndex(button => button.getAttribute('aria-pressed') === 'true')
    if (index < 0) return
    plates.setAttribute('index', index)
    notes.forEach((note, i) => { note.hidden = i !== index })
  }
  choice.addEventListener('change', follow)
  // Put back into the page, the switch returns to its first choice.
  follow()
  return () => choice.removeEventListener('change', follow)
}

function night(host) {
  const tabs = host.querySelector('rdev-tabs')
  if (!tabs) return
  const link = host.querySelector(':scope > div a'), first = link?.getAttribute('href')
  const change = event => {
    if (event.target !== tabs) return
    tabs.querySelector(':scope > div:not([hidden]) rdev-reveal')?.play?.()
    const href = tabs.querySelector('[aria-selected=true]')?.dataset.href
    if (href) link?.setAttribute('href', href)
  }
  host.addEventListener('change', change)
  return () => {
    host.removeEventListener('change', change)
    // Put back into the page, the tabs start from the first place.
    if (first) link.setAttribute('href', first)
  }
}
