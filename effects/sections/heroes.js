// Pick a night: the photo wipes in each time another place is chosen.
// A `data-href` on the buttons of the places also moves the large button below the heading.
export function connectHeroes(host) {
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
