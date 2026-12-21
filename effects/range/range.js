import {linkedField} from '../interface.js'

const number = (raw, fallback) => raw != null && String(raw).trim() && Number.isFinite(+raw) ? +raw : fallback

function bounds(field) {
  const min = number(field.min, 0)
  return [min, Math.max(min, number(field.max, 100))]
}

function origin(host, field, raw) {
  const [min, max] = bounds(field)
  const value = number(raw, NaN)
  if (value >= min && value <= max) return value
  const marker = number(host.getAttribute('default') ?? field.defaultValue, NaN)
  return marker >= min && marker <= max ? marker : (min + max) / 2
}

function build(host, field, editor, label, on, emit) {
  const view = document.createElement('span')
  view.innerHTML = '<i></i><label><small></small></label><em role="status"></em>'
  const [track, chip, error] = view.children
  editor.type = 'number'
  editor.setAttribute('aria-label', label + ' value')
  error.id = editor.id + '-error'
  editor.setAttribute('aria-describedby', error.id)
  chip.prepend(editor)
  field.after(view)
  let start = field.value
  const percent = value => (value - +editor.min) * 100 / (editor.max - editor.min || 1) + '%'
  function configure() {
    const [min, max] = bounds(field)
    editor.min = min
    editor.max = max
    editor.step = field.step === 'any' || number(field.step, 0) > 0 ? field.step : '1'
    chip.hidden = !host.hasAttribute('chip')
    chip.lastChild.textContent = host.getAttribute('unit') || ''
    track.style.setProperty('--origin', percent(origin(host, field, NaN)))
  }
  function paint() {
    track.style.setProperty('--position', percent(host.value))
    if (editor.valueAsNumber !== host.value) editor.value = field.value
    error.textContent = ''
    editor.removeAttribute('aria-invalid')
  }
  on(editor, 'focus', () => { start = field.value })
  for (const type of ['input','change']) on(editor, type, event => {
    event.stopPropagation()
    if (!editor.value || !editor.validity.valid) {
      editor.setAttribute('aria-invalid', 'true')
      error.textContent = editor.min + '–' + editor.max + ', step ' + editor.step
      return
    }
    field.value = editor.value
    emit(type)
  })
  on(editor, 'blur', () => {
    if (error.textContent) {
      field.value = start
      emit('input')
    }
    paint()
  })
  return {configure, paint, dispose:() => view.remove()}
}

export const extend = linkedField('range', ['chip','default','unit'], build,
  (host, field, value) => { field.value = origin(host, field, value) })
