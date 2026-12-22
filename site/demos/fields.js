import {content, escapeField} from './content.js'

// Surround the same native control with its label in the stage and in copied code.
export function fieldParts(key, values, react = false) {
  const controls = content[key]?.controls
  if (!controls?.some(c => c.name === 'caption')) return
  const get = name => escapeField(values.get(name) ?? controls.find(c => c.name === name).default)
  const label = id => `<label ${react ? 'htmlFor' : 'for'}="${id}">${get('caption')}</label>`
  const input = attrs => '<input ' + attrs + (react ? ' />' : '>')
  switch (key) {
    case 'select-motion':
      return [label('export-format'), ['<select name="format" id="export-format">',
        ...['webp','avif','png','jpeg'].map((value, i) => `  <option value="${value}">${get('option' + i)}</option>`), '</select>']]
    case 'signature':
      return [label('query'), [input(`id="query" name="query" type="search" placeholder="${get('placeholder')}"`)]]
    case 'check-trace':
      return ['<label>', [input('type="checkbox" name="grid" value="on"')], `<span>${get('caption')}</span></label>`]
    case 'scale':
      return [label('intensity'), [input(`id="intensity" name="intensity" type="range" min="0" max="100" ${react ? 'defaultValue' : 'value'}="60"`)]]
    case 'file-drop':
      return [label('attachment'), [input('id="attachment" name="attachment" type="file"')]]
    case 'field-note':
      return [label('email'), [input(`id="email" name="email" type="email" ${react ? 'autoComplete' : 'autocomplete'}="email" required`)]]
    case 'magnet':
      return [`<fieldset><legend>${get('caption')}</legend>`, ['S','M','L'].map((value, i) => {
        const checked = i === 1 ? (react ? ' defaultChecked' : ' checked') : ''
        return `<label>${input(`type="radio" name="size" value="${value}"${checked}`)} <span>${get('option' + i)}</span></label>`
      }), '</fieldset>']
    case 'receipt': {
      const note = react ? 'FieldNote' : 'rdev-field-note'
      return [[label('preset'), `<${note} message="Enter a preset name.">${input('type="text" id="preset" name="preset" required' + (react ? ' readOnly={saving}' : ''))}</${note}>`,
        `<button type="submit"${react ? ' disabled={saving}' : ''}>${get('button')}</button>`].join('\n'), react ? ['{message}'] : []]
    }
  }
}

export function mountField(key, el, parts) {
  const [before, children, after = ''] = parts
  const form = document.createElement('form')
  form.className = key === 'select-motion' ? 'export-demo' : 'field-demo'
  form.innerHTML = before + '<slot></slot>\n' + after
  el.innerHTML = children.join('\n')
  form.querySelector('slot').replaceWith(el)
  form.addEventListener('submit', event => event.preventDefault())
  document.querySelector('#art').replaceWith(form)
}
