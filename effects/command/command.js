import {make, icon, plain, underline, glide} from '../parts.js'

export function setup({host, field:list, on, set, id, word, put, keep, animate}) {
  const dialog = list.parentElement, sections = [...list.querySelectorAll('section')]
  const inline = host.hasAttribute('inline'), name = dialog.getAttribute('aria-label') || 'Commands'
  const input = make('input', {type:'text', role:'combobox', 'aria-label':name, 'aria-expanded':'true', 'aria-controls':id, 'aria-autocomplete':'list', placeholder:word('placeholder', 'Type a command'), autocomplete:'off', spellcheck:'false'})
  const crumb = make('button', {type:'button', class:'rd-crumb', hidden:true})
  const top = make('div', {class:'rd-field'}, icon('search'), crumb, input)
  const marker = make('span', {class:'rd-marker', 'aria-hidden':'true'})
  const empty = make('p', {class:'rd-empty', role:'status'})
  const keys = make('p', {class:'rd-keys', 'aria-hidden':'true'})
  put(dialog, top, empty, keys)
  put(list, marker)
  set(list, {id, role:'listbox', 'aria-label':name})

  const items = sections.flatMap(section => {
    set(section, {role:'group'})
    return [...section.querySelectorAll('button, a')].map((button, i) => {
      const text = [...button.childNodes].find(node => node.nodeType === 3 && node.data.trim())
      const page = section.dataset.page ?? ''
      set(button, {role:'option', id:`${id}-${sections.indexOf(section)}-${i}`, tabindex:'-1', 'aria-selected':'false', ...(button.localName === 'button' && {type:'button'}), ...(page && {'data-path':section.getAttribute('aria-label')})})
      return {button, section, page, text, title:(text?.data ?? button.textContent).trim(), words:plain(button.textContent + ' ' + (button.dataset.words ?? ''))}
    })
  })
  let page = '', active
  const shown = () => items.filter(({button}) => !button.hidden)

  function point(item, scroll = true) {
    active = item
    for (const {button} of items) button.setAttribute('aria-selected', button === item?.button)
    glide(marker, item?.button)
    if (!item) return input.removeAttribute('aria-activedescendant')
    input.setAttribute('aria-activedescendant', item.button.id)
    if (!scroll) return
    const top = item.button.offsetTop, end = top + item.button.offsetHeight
    if (top - 36 < list.scrollTop) list.scrollTop = top - 36
    else if (end + 8 > list.scrollTop + list.clientHeight) list.scrollTop = end + 8 - list.clientHeight
  }
  // The window grows and shrinks with the list.
  function fit() {
    const ends = sections.filter(section => !section.hidden).map(section => section.offsetTop + section.offsetHeight + 8)
    list.style.height = Math.max(0, ...ends) + 'px'
  }
  function filter() {
    const text = input.value.trim(), query = plain(text)
    const here = items.filter(item => page ? item.page === page : query || !item.page)
    // Names come first. Notes and extra words count only when no name fits.
    const named = here.filter(({title}) => plain(title).includes(query))
    const fits = new Set(named.length ? named : here.filter(({words}) => words.includes(query)))
    for (const item of items) item.button.hidden = !fits.has(item)
    for (const section of sections) section.hidden = !section.querySelector('[role=option]:not([hidden])')
    list.toggleAttribute('data-everywhere', !page)
    empty.textContent = fits.size ? '' : word('empty-label', 'No command matches “{text}”.', {text})
    underline(shown().map(item => item.text), query)
    fit()
    point(shown()[0])
  }
  const hint = (key, text) => make('span', {}, make('kbd', {}, key), text)
  function enter(next, title = '', turn = 0) {
    const back = word('back-label', 'Back')
    page = next
    crumb.hidden = !next
    crumb.replaceChildren(icon('left'), title)
    crumb.setAttribute('aria-label', `${back}: ${title}`)
    input.value = ''
    keys.replaceChildren(hint('↑↓', word('move-label', 'Move')), hint('Enter', word('run-label', 'Run')), ...(next ? [hint('⌫', back)] : inline && !dialog.matches(':modal') ? [] : [hint('Esc', word('close-label', 'Close'))]))
    filter()
    if (turn) for (const section of sections) animate(section, [{translate:`${turn * 28}px`, opacity:0}, {translate:'0', opacity:1}], 260)
  }
  function leave() { enter('', '', -1); input.focus() }

  // The window grows out of the place it was called from.
  host.show = opener => {
    if (dialog.matches(':modal')) return
    const start = (inline ? dialog : opener)?.getBoundingClientRect()
    if (dialog.open) dialog.close()
    // Safari does not focus a clicked button, and the focus has to return there.
    opener?.focus({preventScroll:true})
    if (inline) dialog.setAttribute('closedby', outside)
    dialog.showModal()
    enter('')
    input.focus()
    const end = dialog.getBoundingClientRect()
    if (start?.width) animate(dialog, [{translate:`${start.x + start.width / 2 - end.x - end.width / 2}px ${start.y - end.y}px`, scale:`${start.width / end.width}`}, {translate:'0 0', scale:'1'}], 380)
  }
  for (const opener of host.querySelectorAll('[data-open-command]')) {
    set(opener, {'aria-haspopup':'dialog'})
    on(opener, 'click', () => host.show(opener))
  }
  // A list on the page stays as it is when someone clicks beside it.
  const outside = dialog.getAttribute('closedby') ?? 'closerequest'
  if (inline) set(dialog, {closedby:'none'})
  const rest = () => {
    if (!inline || dialog.open) return
    dialog.setAttribute('closedby', 'none')
    dialog.setAttribute('open', '')
    enter('')
  }
  on(dialog, 'close', () => { underline([]); rest() })
  // Safari does not support closedby yet.
  on(dialog, 'click', event => { if (event.target === dialog && dialog.matches(':modal')) dialog.close() })
  on(dialog, 'cancel', event => { if (page) { event.preventDefault(); leave() } })
  on(crumb, 'click', leave)
  for (const type of ['input', 'change']) on(input, type, event => {
    event.stopPropagation()
    if (type === 'input') filter()
  })
  on(input, 'keydown', event => {
    if (event.isComposing) return
    const visible = shown(), step = {ArrowDown:1, ArrowUp:-1}[event.key]
    if (step && visible.length) { event.preventDefault(); point(visible[(visible.indexOf(active) + step + visible.length) % visible.length]) }
    else if (event.key === 'Enter') { event.preventDefault(); active?.button.click() }
    else if (page && ((event.key === 'Backspace' && !input.value) || event.key === 'Escape')) { event.preventDefault(); leave() }
  })
  const under = event => items.find(({button}) => button === event.target.closest('[role=option]'))
  on(list, 'mousedown', event => event.preventDefault())
  on(list, 'pointermove', event => {
    const item = under(event)
    if (item && item !== active) point(item, false)
  })
  on(list, 'click', event => {
    const item = under(event)
    if (!item) return
    const {button, title} = item
    if (button.dataset.page) { enter(button.dataset.page, title, 1); input.focus(); return }
    if (dialog.matches(':modal')) dialog.close()
    else enter('')
    host.dispatchEvent(new CustomEvent('run', {bubbles:true, detail:{value:button.value || title, title}}))
  })
  const shortcut = host.getAttribute('shortcut')?.toLowerCase()
  if (shortcut) on(document, 'keydown', event => {
    if (event.key.toLowerCase() !== shortcut || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return
    event.preventDefault()
    host.show()
  })
  let frame
  const size = keep(new ResizeObserver(() => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => { if (dialog.open) { fit(); glide(marker, active?.button) } })
  }))
  for (const section of sections) size.observe(section)
  rest()
  if (!inline) enter('')
  return () => {
    cancelAnimationFrame(frame)
    for (const {button} of items) button.hidden = false
    for (const section of sections) section.hidden = false
    list.style.height = ''
    list.removeAttribute('data-everywhere')
    if (dialog.open) dialog.close()
  }
}
