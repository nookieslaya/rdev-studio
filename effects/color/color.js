import {linkedField} from '../interface.js'

function hex(value) {
  return /^#?[a-f\d]{6}$/i.test(value) ? '#' + String(value).slice(-6).toLowerCase() : ''
}

function build(host, field, editor, label, on, emit) {
  const list = document.createElement('span')
  editor.type = 'text'
  editor.spellcheck = false
  editor.setAttribute('aria-label', label + ' hex')
  field.after(editor, list)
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
  on(list, 'click', event => {
    if (!event.target.value || field.disabled) return
    field.value = event.target.value
    emit('input')
    emit('change')
  })
  return {configure, paint, dispose() { editor.remove(); list.remove() }}
}

export const extend = linkedField('color', ['swatches'], build,
  (_, field, value) => { if (hex(value)) field.value = hex(value) })
