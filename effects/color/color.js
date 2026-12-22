import {linkedField} from '../interface.js'

function hex(value) {
  return /^#?[a-f\d]{6}$/i.test(value) ? '#' + String(value).slice(-6).toLowerCase() : ''
}

function build(host, field, editor, label, on, emit) {
  const list = document.createElement('span')
  const toggle = document.createElement('button')
  toggle.type = 'button'
  toggle.setAttribute('aria-label', label + ' swatches')
  list.setAttribute('role', 'group')
  list.setAttribute('aria-label', label + ' swatches')
  editor.type = 'text'
  editor.spellcheck = false
  editor.setAttribute('aria-label', label + ' hex')
  field.after(editor, toggle, list)
  function configure() {
    list.replaceChildren()
    for (const token of (host.getAttribute('swatches') || '').split(/[,\s]+/)) {
      const color = hex(token)
      if (!color) continue
      const button = document.createElement('button')
      button.type = 'button'
      button.disabled = field.disabled
      button.value = color
      button.style.setProperty('--sample', color)
      button.setAttribute('aria-label', label + ': ' + color)
      list.append(button)
    }
    // Without the Popover API the swatches stay in view.
    const popup = host.hasAttribute('popup') && 'popover' in list && list.children.length > 0
    toggle.hidden = !popup
    toggle.disabled = field.disabled
    toggle.popoverTargetElement = popup ? list : null
    list.popover = popup ? 'auto' : null
  }
  function place(event) {
    if (event.newState !== 'open') return
    const {left, right, top, bottom} = host.getBoundingClientRect()
    const {offsetWidth: width, offsetHeight: height} = list
    list.style.left = Math.max(8, Math.min(right, innerWidth - 8) - (width || right - left)) + 'px'
    list.style.top = (bottom + height + 14 > innerHeight && top > height + 14 ? top - height - 6 : bottom + 6) + 'px'
  }
  function paint() {
    editor.value = host.value
    for (const button of list.children) button.setAttribute('aria-pressed', button.value === host.value)
  }
  for (const type of ['input','change']) on(editor, type, event => {
    event.stopPropagation()
    if (!hex(editor.value)) return
    field.value = hex(editor.value)
    emit(type)
  })
  on(editor, 'blur', paint)
  for (const type of ['beforetoggle','toggle']) on(list, type, place)
  on(document, 'scroll', event => {
    if (list.popover && list.matches(':popover-open') && !list.contains(event.target)) list.hidePopover()
  }, {capture:true, passive:true})
  on(list, 'click', event => {
    if (!event.target.value || field.disabled) return
    field.value = event.target.value
    emit('input')
    emit('change')
  })
  return {configure, paint, dispose() { editor.remove(); toggle.remove(); list.remove() }}
}

export const extend = linkedField('color', ['swatches','popup'], build,
  (_, field, value) => { if (hex(value)) field.value = hex(value) })
