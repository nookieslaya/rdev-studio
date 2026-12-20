import {installCommand} from '../command.js'
import signatureCSS from '../../effects/signature/signature.css?raw'
import signatureJS from '../../effects/signature/signature.js?raw'
import traceCSS from '../../effects/check-trace/check-trace.css?raw'
import magnetCSS from '../../effects/magnet/magnet.css?raw'
import magnetJS from '../../effects/magnet/magnet.js?raw'

import scaleJS from '../../effects/scale/scale.js?raw'
import scaleCSS from '../../effects/scale/scale.css?raw'

import noteCSS from '../../effects/field-note/field-note.css?raw'
import noteJS from '../../effects/field-note/field-note.js?raw'

import receiptCSS from '../../effects/receipt/receipt.css?raw'
import {initReceiptDemo} from './receipt-demo.js'
import receiptDemoSource from './receipt-demo.js?raw'

import fileDropCSS from '../../effects/file-drop/file-drop.css?raw'
import fileDropJS from '../../effects/file-drop/file-drop.js?raw'

const examples = {
  'file-drop': {
    id:'file-drop', title:'File Drop', component:'FileDrop', css:fileDropCSS, js:fileDropJS,
    description:'The edge of the field lights up under a dragged file. Once dropped, its name appears next to the file button.',
    hint:'Drag a file onto the field, or press Enter to choose one',
    html:'<label for="attachment">Attach a file</label>\n<rdev-file-drop><input id="attachment" name="attachment" type="file"></rdev-file-drop>',
    jsx:'<><label htmlFor="attachment">Attach a file</label><FileDrop><input id="attachment" name="attachment" type="file" /></FileDrop></>'
  },
  receipt: {
    id:'receipt', title:'Receipt', component:'Receipt', css:receiptCSS,
    description:'After a successful save, a check mark draws itself beside the message.',
    hint:'Name the preset and save it in this tab',
    html:`<label for="preset">Preset name</label>
<rdev-field-note message="Enter a preset name."><input type="text" id="preset" name="preset" required></rdev-field-note>
<button type="submit">Save preset</button>
<rdev-receipt></rdev-receipt>`
  },
  'field-note': {
    id:'field-note', title:'Field Note', component:'FieldNote', css:noteCSS, js:noteJS,
    description:'When a field needs attention, a hint with a vertical bar appears below it. Once the value is corrected, the hint disappears.',
    hint:'Leave the empty field with Tab, then enter an email address',
    html:'<label for="email">Email address</label>\n<rdev-field-note message="Enter an email address, e.g. name@example.com."><input id="email" name="email" type="email" autocomplete="email" required></rdev-field-note>',
    jsx:'<><label htmlFor="email">Email address</label><FieldNote message="Enter an email address, e.g. name@example.com."><input id="email" name="email" type="email" autoComplete="email" required /></FieldNote></>'
  },
  scale: {
    id:'scale', title:'Scale', component:'Scale', css:scaleCSS, js:scaleJS,
    description:'Highlighted tick marks reach up to the handle. As you drag it or use the arrow keys, the highlight follows.',
    hint:'Drag the handle or change the value with the arrow keys',
    html:'<label for="intensity">Intensity</label>\n<rdev-scale><input id="intensity" name="intensity" type="range" min="0" max="100" value="60"></rdev-scale>',
    jsx:'<label>Intensity <Scale><input name="intensity" type="range" min="0" max="100" defaultValue={60} /></Scale></label>'
  },
  signature: {
    id:'signature', title:'Signature', component:'Signature', css:signatureCSS, js:signatureJS,
    description:'The line unrolls from where you click. When you enter with Tab, it starts in the middle of the field.',
    hint:'Click near the edge of the field, or move to it with Tab',
    html:'<label for="query">Search the library</label>\n<rdev-signature><input id="query" name="query" type="search" placeholder="Effect name"></rdev-signature>',
    jsx:'<label>Search the library <Signature><input name="query" type="search" /></Signature></label>'
  },
  'check-trace': {
    id:'check-trace', title:'Check Trace', component:'CheckTrace', css:traceCSS,
    description:'The check mark is drawn in one stroke. Clearing the box reverses it.',
    hint:'Click the option or toggle it with Space',
    html:'<label><rdev-check-trace><input type="checkbox" name="grid" value="on"></rdev-check-trace> Show grid</label>',
    jsx:'<label><CheckTrace><input type="checkbox" name="grid" /></CheckTrace> Show grid</label>'
  },
  magnet: {
    id:'magnet', title:'Magnet', component:'Magnet', css:magnetCSS, js:magnetJS,
    description:'The highlight follows your choice and adapts to the width of the next option.',
    hint:'Choose a size or change it with the arrow keys',
    html:'<fieldset><legend>Size</legend>\n<rdev-magnet>\n  <label><input type="radio" name="size" value="S"> S</label>\n  <label><input type="radio" name="size" value="M" checked> M</label>\n  <label><input type="radio" name="size" value="L"> L</label>\n</rdev-magnet>\n</fieldset>',
    jsx:`<fieldset>
      <legend>Size</legend>
      <Magnet>
        {['S', 'M', 'L'].map(size => (
          <label key={size}>
            <input type="radio" name="size" value={size} defaultChecked={size === 'M'} />
            {size}
          </label>
        ))}
      </Magnet>
    </fieldset>`
  }
}

export function initFormEffect(key) {
  const effect = examples[key]
  const $ = selector => document.querySelector(selector)
  document.title = `${effect.title} · rdev/studio`
  $('.crumb strong').textContent = $('h1').textContent = effect.title
  $('.component-tag').textContent = `<rdev-${effect.id}>`
  $('.intro p').textContent = effect.description
  $('.hint span').textContent = effect.hint
  $('.stage').classList.add('select-stage')
  const form = document.createElement('form')
  form.className = 'field-demo'
  form.innerHTML = effect.html
  form.addEventListener('submit', event => event.preventDefault())
  if (key === 'receipt') initReceiptDemo(form)
  $('#art').replaceWith(form)
  const settings = $('.settings')
  const reset = $('#reset')
  settings.innerHTML = `<div class="group">Motion style</div>
    <label class="range"><span>Transition time <output></output></span><input name="duration" type="range" min="0" max="700" step="10" value="240"></label>
    <label class="light-color">Accent<input name="accent" type="color" value="#ff7a4d"></label>
    ${key === 'magnet' ? '<label class="range"><span>Highlight strength <output></output></span><input name="strength" type="range" min="0" max="100" value="20"></label>' : ''}
    ${key === 'signature' ? '<label class="range"><span>Line thickness <output></output></span><input name="thickness" type="range" min="1" max="6" value="2"></label>' : ''}
    <div class="divider"></div>`
  settings.append(reset)
  const controls = [...settings.querySelectorAll('input')]
  function update() {
    for (const input of controls) {
      if (input.type === 'color') { form.style.setProperty('--rdev-accent', input.value); continue }
      const [property, unit] = {
        duration:['--rdev-duration', 'ms'],
        thickness:['--signature-thickness', 'px'],
        strength:['--magnet-strength', '%']
      }[input.name]
      const value = input.value + unit
      form.style.setProperty(property, unit === '%' ? input.value / 100 : value)
      input.closest('label').querySelector('output').value = value
      input.setAttribute('aria-valuetext', value)
      input.style.setProperty('--fill', `${(input.value-input.min)/(input.max-input.min)*100}%`)
    }
  }
  settings.addEventListener('input', update)
  reset.onclick = () => { controls.forEach(input => {input.value=input.defaultValue}); form.reset(); update() }
  update()
  return {
    [`${effect.id}.css`]:effect.css,
    ...(effect.js ? {[`${effect.id}.js`]:effect.js} : {}),
    get Usage() { return `<!-- ${installCommand} -->
<script type="module">import '@rdev-studio/styles/${effect.id}'${key === 'receipt' ? "\nimport '@rdev-studio/styles/field-note'\n" + receiptDemoSource + "\ninitReceiptDemo(document.querySelector('rdev-receipt').closest('form'))" : ''}</script>

<form style="${form.style.cssText}">
${effect.html}
</form>` },
    get React() {
      if (key === 'receipt') return `import { useState } from 'react'
import { Receipt, FieldNote } from '@rdev-studio/styles/react'

export default function PresetForm({ savePreset }) {
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const field = event.currentTarget.elements.preset
    setMessage('')
    setError('')
    setSaving(true)
    try {
      await savePreset(field.value)
      setMessage('Preset saved.')
    } catch {
      setError('Saving failed. Try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} onChange={() => setMessage('')} onReset={() => setMessage('')}
      style={{ ${[...form.style].map(name => `'${name}': '${form.style.getPropertyValue(name)}'`).join(', ')} }}>
      <label htmlFor="preset">Preset name</label>
      <FieldNote><input id="preset" name="preset" required readOnly={saving} /></FieldNote>
      <button disabled={saving}>Save preset</button>
      <Receipt>{message}</Receipt>
      {error && <p role="alert">{error}</p>}
    </form>
  )
}`
      return `import { ${effect.component} } from '@rdev-studio/styles/react'

export default function Field() {
  return (
    <form style={{ ${[...form.style].map(name => `'${name}': '${form.style.getPropertyValue(name)}'`).join(', ')} }}>
      ${effect.jsx}
    </form>
  )
}` }
  }
}
