import {effectUrl, readRoute} from './routes.js'
import {effects, categories, matches} from './catalog.js'
import {looks, setLook} from './look.js'

export function connectPalette() {
  const dialog = document.querySelector('.palette')
  const input = dialog.querySelector('input')
  const list = dialog.querySelector('[role=listbox]')
  const empty = dialog.querySelector('.palette-empty')
  const opener = document.querySelector('.open-search')
  const current = readRoute(location.href).slug
  let active = 0
  opener.hidden = false

  // Looks show up only when somebody asks for one.
  const lookWords = 'look theme mode color colour'
  const commands = Object.entries(looks).map(([look, blurb]) => ({look, slug:'look-' + look, title:look[0].toUpperCase() + look.slice(1), blurb}))
  const entries = [...commands, ...effects]
  const options = entries.map(effect => {
    const option = document.createElement('li')
    option.id = 'option-' + effect.slug
    option.role = 'option'
    const title = document.createElement('strong')
    title.textContent = effect.title
    const blurb = document.createElement('span')
    blurb.textContent = effect.blurb
    const category = document.createElement('small')
    category.textContent = effect.look ? 'Look of the site' : effect.slug === current ? 'Open now' : categories[effect.category]
    option.append(title, blurb, category)
    option.addEventListener('click', () => open(effect))
    option.addEventListener('pointermove', () => mark(shown().indexOf(option)))
    list.append(option)
    return option
  })
  const shown = () => options.filter(option => !option.hidden)
  function open(entry) {
    if (!entry.look) { location.href = effectUrl(entry.slug); return }
    dialog.close()
    setLook(entry.look)
  }
  const fits = (entry, text) => entry.look
    ? text.length > 1 && [...lookWords.split(' '), entry.look, ...entry.blurb.toLowerCase().split(/\W+/)].some(word => word.startsWith(text.toLowerCase()))
    : matches(entry, text)
  function mark(position, scroll) {
    const visible = shown()
    active = visible.length ? (position + visible.length) % visible.length : 0
    for (const option of options) option.setAttribute('aria-selected', option === visible[active])
    if (visible[active]) input.setAttribute('aria-activedescendant', visible[active].id)
    else input.removeAttribute('aria-activedescendant')
    if (scroll) visible[active]?.scrollIntoView({block:'nearest'})
  }
  function filter() {
    entries.forEach((entry, i) => { options[i].hidden = !fits(entry, input.value.trim()) })
    empty.textContent = shown().length ? '' : `No effect for “${input.value.trim()}”. Try another word.`
    mark(0, true)
  }
  function show() {
    if (dialog.open) return
    input.value = ''
    dialog.showModal()
    filter()
  }
  input.addEventListener('input', filter)
  input.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      mark(active + (event.key === 'ArrowDown' ? 1 : -1), true)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const option = shown()[active]
      if (option) open(entries[options.indexOf(option)])
    }
  })
  // Safari does not support closedby yet.
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const r = dialog.getBoundingClientRect()
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close()
  })
  opener.addEventListener('click', show)
  onShortcut(show)
}

export function onShortcut(run) {
  document.addEventListener('keydown', event => {
    if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return
    event.preventDefault()
    run()
  })
}
