import {make, icon, plain, assign, send, nameOf} from '../parts.js'

const split = text => text.split(/[,;\n]/).map(part => part.trim().replace(/\s+/g, ' ')).filter(Boolean)
export function setup({host, field, on, word, put, watch, replace, flip, animate}) {
  const name = nameOf(field), max = +host.getAttribute('max') > 0 ? +host.getAttribute('max') : Infinity
  let tags = []
  const editor = make('input', {type:'text', 'aria-label':name, placeholder:word('placeholder', 'Add your own'), autocomplete:'off', enterkeyhint:'done'})
  const last = make('li', {class:'rd-editor'}, editor)
  const list = make('ul', {role:'list', 'aria-label':name}, last)
  const box = make('div', {class:'rd-field'}, list)
  const tray = make('div', {class:'rd-tray', role:'group', 'aria-label':word('ideas-label', 'Ideas')})
  const status = make('p', {class:'rd-status', role:'status'})
  const chips = new Map(), offers = new Map()
  put(host, box, tray, status)
  replace(field, editor, status)

  function chip(tag) {
    const remove = make('button', {type:'button', 'aria-label':`${word('remove-label', 'Remove')} ${tag}`}, icon('close'))
    on(remove, 'click', () => drop(tag))
    on(remove, 'keydown', event => {
      const buttons = [...list.querySelectorAll('button')], at = buttons.indexOf(remove)
      if (event.key === 'Backspace' || event.key === 'Delete') drop(tag)
      else if (event.key === 'ArrowLeft') buttons[at - 1]?.focus()
      else if (event.key === 'ArrowRight') (buttons[at + 1] ?? editor).focus()
      else return
      event.preventDefault()
    })
    return make('li', {class:'rd-chip'}, make('span', {}, tag), remove)
  }
  for (const idea of split(host.getAttribute('ideas') ?? '')) {
    const button = make('button', {type:'button'}, icon('plus'), idea)
    on(button, 'click', () => {
      add(idea, button)
      ;([...tray.children].find(node => !node.hidden) ?? editor).focus()
    })
    offers.set(idea, button)
    tray.append(button)
  }
  tray.hidden = !offers.size

  function render() {
    for (const tag of tags) if (!chips.has(tag)) chips.set(tag, chip(tag))
    // The editor stays in place, so it keeps the focus.
    for (const [tag, node] of chips) if (!tags.includes(tag)) node.remove()
    tags.forEach((tag, i) => { if (list.children[i] !== chips.get(tag)) list.insertBefore(chips.get(tag), list.children[i]) })
    for (const [idea, button] of offers) {
      button.hidden = tags.some(tag => plain(tag) === plain(idea))
      button.disabled = field.disabled
    }
    editor.disabled = field.disabled
    for (const button of list.querySelectorAll('button')) button.disabled = field.disabled
  }
  // The field holds the list as text, so a form sends it like any other value.
  function save(next) {
    flip(() => [...list.children, ...tray.children].filter(node => !node.hidden), () => { tags = next; render() })
    assign(field, tags.join(', '))
    send(field)
  }
  function add(text, from) {
    const [tag] = split(text)
    if (!tag) return
    const same = tags.find(other => plain(other) === plain(tag))
    if (same) {
      status.textContent = word('same-label', '{tag} is already on the list.', {tag:same})
      animate(chips.get(same), {scale:['1', '1.12', '1']}, 280, {easing:'ease-out'})
      return
    }
    if (tags.length >= max) { status.textContent = word('full-label', 'That is all {max}. Remove one to add another.', {max}); return }
    const start = from?.getBoundingClientRect()
    status.textContent = ''
    save([...tags, tag])
    // An idea travels from the tray to the list. A typed tag grows where it was typed.
    const node = chips.get(tag), end = node.getBoundingClientRect()
    animate(node, start ? [{translate:`${start.x - end.x}px ${start.y - end.y}px`}, {translate:'0 0'}] : [{scale:'.7', opacity:0}, {}], start ? 420 : 240)
  }
  function drop(tag) {
    const at = tags.indexOf(tag)
    if (at < 0) return
    save(tags.filter(other => other !== tag))
    const undo = make('button', {type:'button'}, word('undo-label', 'Undo'))
    on(undo, 'click', () => {
      status.textContent = ''
      if (!tags.includes(tag)) save([...tags.slice(0, at), tag, ...tags.slice(at)])
      editor.focus()
    })
    status.replaceChildren(word('removed-label', '{tag} removed.', {tag}), ' ', undo)
    ;(chips.get(tags[at - 1])?.querySelector('button') ?? editor).focus()
  }
  function type() {
    for (const text of split(editor.value)) add(text)
    editor.value = ''
  }

  on(box, 'click', event => { if (!event.target.closest('button')) editor.focus() })
  for (const event of ['input', 'change']) on(editor, event, event => event.stopPropagation())
  on(editor, 'keydown', event => {
    if (event.isComposing) return
    const buttons = list.querySelectorAll('button')
    if ((event.key === 'Enter' || event.key === ',') && editor.value.trim()) { event.preventDefault(); type() }
    else if ((event.key === 'Backspace' || event.key === 'ArrowLeft') && !editor.value && buttons.length) { event.preventDefault(); buttons[buttons.length - 1].focus() }
  })
  on(editor, 'paste', event => {
    const parts = split(event.clipboardData.getData('text'))
    if (parts.length < 2) return
    event.preventDefault()
    parts.forEach(part => add(part))
  })
  on(editor, 'blur', type)
  function read() {
    const next = [...new Set(split(field.value))]
    if (next.join() !== tags.join()) tags = next
    render()
  }
  watch(field, read)
  read()
}
