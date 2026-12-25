// Joined columns: a counter keeps its prices in data attributes named after the values of the switch.
function rooms(host) {
  const show = name => {
    for (const price of host.querySelectorAll('rdev-counter')) {
      const value = price.dataset[name]
      if (value && price.getAttribute('value') !== value) price.setAttribute('value', value)
    }
  }
  const change = event => { if (event.target.localName === 'rdev-segment') show(event.detail?.value) }
  // Put back into the page, the switch returns to its first choice.
  show(host.querySelector('rdev-segment [aria-pressed=true]')?.value)
  host.addEventListener('change', change)
  return () => host.removeEventListener('change', change)
}

// Build your trip: `night` is the price of one night for one person, the value of an extra is its price for one person.
function calculator(host) {
  const form = host.querySelector('form'), total = form?.querySelector('output rdev-counter')
  if (!total) return
  const money = value => (total.getAttribute('prefix') ?? '') + value.toLocaleString(document.documentElement.lang || 'en') + (total.getAttribute('suffix') ?? '')
  const write = (name, text) => { for (const node of form.querySelectorAll(`[data-${name}]`)) if (node.textContent !== text) node.textContent = text }
  const update = () => {
    const nights = Number(form.elements.nights?.value) || 0, people = Number(form.elements.people?.value) || 1
    const base = nights * people * (Number(host.getAttribute('night')) || 0)
    const extras = [...form.querySelectorAll('[name=extra]:checked')].reduce((sum, extra) => sum + Number(extra.value), 0) * people
    write('nights', String(nights))
    write('people', String(people))
    write('base', money(base))
    write('extras', money(extras))
    if (total.getAttribute('value') !== String(base + extras)) total.setAttribute('value', base + extras)
  }
  form.addEventListener('input', update)
  update()
  return () => form.removeEventListener('input', update)
}

export const connectPricing = host => (host.getAttribute('layout') === 'calculator' ? calculator : rooms)(host)
