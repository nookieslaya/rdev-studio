// The photo wipes in each time another place is chosen.
export function connect(section) {
  const tabs = section.querySelector('rdev-tabs')
  const wipe = () => tabs.querySelector('.place:not([hidden]) rdev-reveal').play()
  tabs.addEventListener('change', wipe)
  return () => tabs.removeEventListener('change', wipe)
}
