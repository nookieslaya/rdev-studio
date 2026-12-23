const night = 190 // Price of one night for one person.
const euro = value => '€' + value.toLocaleString('en')

export function connect(section) {
  const form = section.querySelector('form')
  const update = () => {
    const nights = Number(form.elements.nights.value)
    const people = Number(form.elements.people.value) || 1
    const chosen = [...form.querySelectorAll('[name=extra]:checked')]
    const base = nights * people * night
    const extras = chosen.reduce((sum, extra) => sum + Number(extra.value), 0) * people
    form.querySelector('.stay').textContent = `${nights} nights, ${people} ${people > 1 ? 'people' : 'person'}`
    form.querySelector('.base').textContent = euro(base)
    form.querySelector('.extras').textContent = euro(extras)
    form.querySelector('rdev-counter').setAttribute('value', base + extras)
  }
  form.addEventListener('input', update)
  return () => form.removeEventListener('input', update)
}
