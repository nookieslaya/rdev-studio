import {installCommand} from '../command.js'
import js from '../../effects/echo/echo.js?raw'
import css from '../../effects/echo/echo.css?raw'

export function initEcho() {
  document.title = 'Echo · rdev/studio'
  document.querySelector('.crumb strong').textContent = 'Echo'
  document.querySelector('h1').textContent = 'Echo'
  document.querySelector('.component-tag').textContent = '<rdev-echo>'
  document.querySelector('.intro p').textContent = 'Two colored reflections slide out from under the letters at the pointer.'
  document.querySelector('.hint span').textContent = 'Move the pointer or a finger over the letters'
  document.querySelector('.stage').classList.add('echo-stage')
  const sample = document.createElement('rdev-echo')
  sample.className = 'echo-sample'
  sample.textContent = 'Reverb.'
  document.querySelector('#art').replaceWith(sample)
  const settings = document.querySelector('.settings')
  const reset = settings.querySelector('#reset')
  settings.innerHTML = `
    <div class="group">Reflections</div>
    <label class="range"><span>Radius <output></output></span><input name="radius" type="range" min="32" max="170" value="84"></label>
    <label class="range"><span>Spread <output></output></span><input name="spread" type="range" min="0" max="18" value="6"></label>
    <div class="divider"></div>
    <div class="group">Colors</div>
    <div class="echo-colors">
      <label class="light-color">Text<input name="ink" type="color" value="#f9ece0"></label>
      <label class="light-color">Left reflection<input name="left" type="color" value="#fd547e"></label>
      <label class="light-color">Right reflection<input name="right" type="color" value="#53e7fa"></label>
    </div>
    <div class="divider"></div>`
  settings.append(reset)
  const controls = [...settings.querySelectorAll('input')]
  const {ink, left, right, radius, spread} = Object.fromEntries(controls.map(input => [input.name, input]))
  function update() {
    sample.style.color = ink.value
    sample.style.setProperty('--echo-left', left.value)
    sample.style.setProperty('--echo-right', right.value)
    for (const input of [radius, spread]) {
      sample.setAttribute(input.name, input.value)
      input.closest('label').querySelector('output').value = `${input.value} px`
      input.style.setProperty('--fill', `${100 * (input.value-input.min)/(input.max-input.min)}%`)
    }
  }
  settings.addEventListener('input', update)
  reset.onclick = () => { controls.forEach(input => { input.value = input.defaultValue }); update() }
  update()
  return {'echo.js':js, 'echo.css':css, get Usage() { return `<!-- ${installCommand} -->
<script type="module">
  import '@rdev-studio/styles/echo'
</script>

<rdev-echo radius="${radius.value}" spread="${spread.value}"
  style="color: ${ink.value}; --echo-left: ${left.value}; --echo-right: ${right.value}">
  <h2>Reverb.</h2>
</rdev-echo>` }, get React() { return `import { Echo } from '@rdev-studio/styles/react'

export default function Example() {
  return (
    <Echo radius={${radius.value}} spread={${spread.value}}
      leftColor="${left.value}" rightColor="${right.value}" style={{ color: '${ink.value}' }}>
      <h2>Reverb.</h2>
    </Echo>
  )
}` }}
}
