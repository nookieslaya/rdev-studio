export function colorControl(card, title, initial) {
  const name = '--' + card.localName.slice(5) + '-color'
  const label = document.createElement('label')
  label.className = 'light-color'
  const input = document.createElement('input')
  input.type = 'color'
  input.name = name
  input.defaultValue = initial
  label.append(title, input)
  const reset = document.querySelector('#reset')
  const divider = reset.previousElementSibling
  const anchor = divider?.matches('.divider') ? divider : reset
  anchor.before(label)
  input.oninput = () => card.style.setProperty(name, input.value)
  reset.addEventListener('click', () => {
    input.value = initial
    card.style.removeProperty(name)
  })
  return {
    get css() { return card.style.getPropertyValue(name) ? `; ${name}: ${input.value}` : '' },
    get react() { return card.style.getPropertyValue(name) ? ` color="${input.value}"` : '' }
  }
}
