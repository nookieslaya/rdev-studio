import {content, escapeField} from './content.js'

// Surround the same native control with its label in the stage and in copied code.
export function fieldParts(key, values) {
  const controls = content[key]?.controls
  if (!controls?.some(c => c.name === 'caption')) return
  const get = name => escapeField(values.get(name) ?? controls.find(c => c.name === name).default)
  const label = id => `<label for="${id}">${get('caption')}</label>`
  const input = attrs => '<input ' + attrs + '>'
  switch (key) {
    case 'signature':
      return [label('query'), [input(`id="query" name="query" type="search" placeholder="${get('placeholder')}"`)]]
    case 'scale':
      return [label('intensity'), [input(`id="intensity" name="intensity" type="range" min="0" max="100" value="60"`)]]
    case 'file-drop':
      return [label('attachment'), [input('id="attachment" name="attachment" type="file"')]]
    case 'magnet':
      return [`<fieldset><legend>${get('caption')}</legend>`, ['S','M','L'].map((value, i) => {
        const checked = i === 1 ? ' checked' : ''
        return `<label>${input(`type="radio" name="size" value="${value}"${checked}`)} <span>${get('option' + i)}</span></label>`
      }), '</fieldset>']
    case 'receipt': {
      return [[['<rdev-field>', '  ' + label('preset'), '  ' + input('type="text" id="preset" name="preset" required'), '  <p data-error>Enter a preset name.</p>', '</rdev-field>'].join('\n'),
        `<button type="submit">${get('button')}</button>`].join('\n'), []]
    }
  }
}

export function mountField(key, el, parts) {
  const [before, children, after = ''] = parts
  const form = document.createElement('form')
  form.className = 'field-demo'
  form.innerHTML = before + '<slot></slot>\n' + after
  el.innerHTML = children.join('\n')
  form.querySelector('slot').replaceWith(el)
  form.addEventListener('submit', event => event.preventDefault())
  document.querySelector('#art').replaceWith(form)
}
