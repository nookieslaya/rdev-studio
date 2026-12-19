import {installCommand} from '../command.js'
import js from '../../effects/select-motion/select-motion.js?raw'
import css from '../../effects/select-motion/select-motion.css?raw'

export function initSelectMotion() {
  const $ = selector => document.querySelector(selector)
  document.title = 'Select Motion · rdev/studio'
  $('.crumb strong').textContent = $('h1').textContent = 'Select Motion'
  $('.component-tag').textContent = '<rdev-select-motion>'
  $('.intro p').textContent = 'The list slides out gently and the arrow turns as it opens.'
  $('.hint span').textContent = 'Open the list and choose a file format'
  $('.stage').classList.add('select-stage')
  const form = document.createElement('form')
  form.className = 'export-demo'
  form.innerHTML = `
    <label for="export-format">File format</label>
    <rdev-select-motion><select name="format" id="export-format">
      <option value="webp">WebP</option><option value="avif">AVIF</option>
      <option value="png">PNG</option><option value="jpeg">JPEG</option>
    </select></rdev-select-motion>`
  $('#art').replaceWith(form)
  const settings = $('.settings')
  const reset = $('#reset')
  settings.innerHTML = `
    <div class="group">List motion</div>
    <label class="range"><span>Transition time <output></output></span><input name="duration" type="range" min="0" max="500" step="10" value="180"></label>
    <label class="range"><span>Offset <output></output></span><input name="offset" type="range" min="0" max="24" value="6"></label>
    <label class="light-color">Accent<input name="accent" type="color" value="#ff7a4d"></label>
    <div class="divider"></div>`
  settings.append(reset)
  const wrapper = form.querySelector('rdev-select-motion')
  const inputs = [...settings.querySelectorAll('input')]
  const update = () => {
    for (const input of inputs) {
      if (input.type === 'color') { wrapper.style.setProperty('--rdev-accent', input.value); continue }
      const isTime = input.name === 'duration'
      const display = `${input.value}${isTime ? 'ms' : 'px'}`
      wrapper.style.setProperty(`--select-${input.name}`, isTime ? display : `-${display}`)
      input.closest('label').querySelector('output').value = display
      input.setAttribute('aria-valuetext', display)
      input.style.setProperty('--fill', `${input.value / input.max * 100}%`)
    }
  }
  settings.addEventListener('input', update)
  reset.onclick = () => { inputs.forEach(input => {input.value = input.defaultValue}); update() }
  update()
  return {'select-motion.js': js, 'select-motion.css': css, get Usage() {return `<!-- ${installCommand} -->
<script type="module">import '@rdev-studio/styles/select-motion'</script>

<label for="format">File format</label>
<rdev-select-motion style="${wrapper.style.cssText}">
  <select id="format" name="format">
    <option value="webp">WebP</option>
    <option value="png">PNG</option>
  </select>
</rdev-select-motion>`}, get React() {return `import { useState } from 'react'
import { SelectMotion } from '@rdev-studio/styles/react'

export default function FormatField() {
  const [format, setFormat] = useState('webp')
  return (
    <label>
      File format
      <SelectMotion duration={${inputs[0].value}} offset={${inputs[1].value}} style={{ '--rdev-accent': '${inputs[2].value}' }}>
        <select name="format" value={format} onChange={e => setFormat(e.target.value)}>
          <option value="webp">WebP</option>
          <option value="png">PNG</option>
        </select>
      </SelectMotion>
    </label>
  )
}`}}
}
