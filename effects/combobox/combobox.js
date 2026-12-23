import {make, icon, plain, underline, assign, send, nameOf, glide} from '../parts.js'

export function setup({host, field:select, on, id, word, put, watch, keep, replace}) {
  const name = nameOf(select)
  const input = make('input', {type:'text', role:'combobox', 'aria-label':name, 'aria-expanded':'false', 'aria-controls':id, 'aria-autocomplete':'list', autocomplete:'off', spellcheck:'false', placeholder:word('placeholder', '')})
  const picture = make('img', {alt:''})
  const clear = make('button', {type:'button', class:'rd-clear', 'aria-label':word('clear-label', 'Clear'), hidden:true}, icon('close'))
  const field = make('div', {class:'rd-field'}, input, clear, icon('chevron'))
  const list = make('div', {role:'listbox', id, 'aria-label':name, popover:'manual'})
  const marker = make('span', {class:'rd-marker', 'aria-hidden':'true'})
  const empty = make('p', {class:'rd-empty', hidden:true})
  const status = make('p', {class:'rd-quiet', role:'status'})
  const problem = make('p', {class:'rd-status', role:'alert'})
  let rows = [], active, open = false
  put(host, field, list, status, problem)
  replace(select, input, problem)

  function build() {
    let serial = 0
    rows = []
    list.replaceChildren(marker)
    const add = (option, box, group = '') => {
      if (!option.value) return
      const {image, note = ''} = option.dataset
      const title = make('strong', {}, option.label)
      const row = make('div', {role:'option', id:`${id}-${++serial}`, 'aria-selected':'false', 'aria-disabled':option.disabled || option.parentElement.disabled ? 'true' : null},
        image ? make('img', {src:image, alt:'', loading:'lazy'}) : null, title, note ? make('span', {}, note) : null, icon('check'))
      rows.push({row, option, box, text:title.firstChild, words:plain([option.label, note, group].join(' '))})
      box.append(row)
    }
    for (const child of select.children) {
      if (child.localName === 'option') { add(child, list); continue }
      const title = `${id}-group-${++serial}`
      const box = make('div', {role:'group', 'aria-labelledby':title}, make('div', {class:'rd-group', id:title}, child.label))
      for (const option of child.children) add(option, box, child.label)
      list.append(box)
    }
    list.append(empty)
  }
  const shown = () => rows.filter(({row}) => !row.hidden)
  const usable = () => shown().filter(({row}) => !row.ariaDisabled)
  const chosen = () => rows.find(({option}) => option.selected)

  function point(item, scroll = true) {
    active = item
    for (const {row} of rows) row.toggleAttribute('data-active', row === item?.row)
    glide(marker, item?.row)
    if (!item) return input.removeAttribute('aria-activedescendant')
    input.setAttribute('aria-activedescendant', item.row.id)
    if (!scroll) return
    const top = item.row.offsetTop, end = top + item.row.offsetHeight
    if (top - 34 < list.scrollTop) list.scrollTop = top - 34
    else if (end + 6 > list.scrollTop + list.clientHeight) list.scrollTop = end + 6 - list.clientHeight
  }
  function filter(text) {
    text = text.trim()
    const query = plain(text)
    for (const {row, words} of rows) row.hidden = !words.includes(query)
    for (const {box} of rows) if (box !== list) box.hidden = !box.querySelector('[role=option]:not([hidden])')
    const count = shown().length
    empty.hidden = count > 0
    empty.textContent = count ? '' : word('empty-label', 'Nothing matches “{text}”.', {text})
    status.textContent = count ? word('results-label', '{count} results', {count}) : empty.textContent
    underline(shown().map(item => item.text), query)
    point(query ? usable()[0] : chosen() ?? usable()[0])
  }
  // The list lies above the page, so no parent can cut it off.
  function place() {
    const box = field.getBoundingClientRect(), view = visualViewport
    const top = view?.offsetTop ?? 0, bottom = top + (view?.height ?? innerHeight)
    const below = bottom - box.bottom - 14, above = box.top - top - 14
    const up = below < 240 && above > below
    list.toggleAttribute('data-up', up)
    Object.assign(list.style, {
      left:box.left + 'px', width:box.width + 'px', maxHeight:Math.min(336, Math.max(120, up ? above : below)) + 'px',
      top:up ? 'auto' : box.bottom + 6 + 'px', bottom:up ? innerHeight - box.top + 6 + 'px' : 'auto'
    })
  }
  function show(text = '') {
    if (input.disabled) return
    if (!open) {
      open = true
      list.showPopover?.()
      input.setAttribute('aria-expanded', 'true')
      place()
    }
    filter(text)
  }
  function paint() {
    const item = chosen()
    if (!open) input.value = item?.option.label ?? ''
    input.disabled = select.disabled
    const image = item?.option.dataset.image
    if (image) {
      picture.src = image
      field.prepend(picture)
    } else picture.remove()
    clear.hidden = !item || select.disabled || ![...select.options].some(option => !option.value)
    for (const {row} of rows) row.setAttribute('aria-selected', row === item?.row)
    if (item) problem.textContent = ''
  }
  function hide() {
    if (!open) return
    open = false
    list.hidePopover?.()
    marker.style.height = ''
    input.setAttribute('aria-expanded', 'false')
    input.removeAttribute('aria-activedescendant')
    status.textContent = ''
    underline([])
    paint()
  }
  function choose(item) {
    if (!item || item.row.ariaDisabled) return
    assign(select, item.option.value)
    hide()
    send(select)
  }

  on(field, 'mousedown', event => {
    if (event.target.closest('input, button')) return
    event.preventDefault()
    input.focus()
    open ? hide() : show()
  })
  on(input, 'click', () => { if (!open) { show(); input.select() } })
  on(input, 'blur', hide)
  // Typing here is not a change of the form yet.
  for (const type of ['input', 'change']) on(input, type, event => {
    event.stopPropagation()
    if (type === 'input') show(input.value)
  })
  on(input, 'keydown', event => {
    if (event.isComposing) return
    const list = usable(), step = {ArrowDown:1, ArrowUp:-1}[event.key]
    if (step) {
      event.preventDefault()
      if (!open) show()
      else if (list.length) point(list[(list.indexOf(active) + step + list.length) % list.length])
    } else if (event.key === 'Enter' && open) { event.preventDefault(); choose(active) }
    else if (event.key === 'Escape' && open) { event.preventDefault(); event.stopPropagation(); hide() }
  })
  const under = event => rows.find(({row}) => row === event.target.closest('[role=option]'))
  on(list, 'mousedown', event => event.preventDefault())
  on(list, 'pointermove', event => {
    const item = under(event)
    if (item && item !== active && !item.row.ariaDisabled) point(item, false)
  })
  on(list, 'click', event => choose(under(event)))
  on(clear, 'click', () => {
    assign(select, '')
    send(select)
    input.focus()
    show()
  })
  on(document, 'scroll', event => { if (open && !list.contains(event.target)) place() }, {capture:true, passive:true})
  on(window, 'resize', () => { if (open) place() })
  if (globalThis.visualViewport) on(visualViewport, 'resize', () => { if (open) place() })
  watch(select, paint)
  // Options that arrive later, for example from a server.
  keep(new MutationObserver(() => { build(); paint(); if (open) filter(input.value) })).observe(select, {childList:true, subtree:true})
  build()
  paint()
  return hide
}
