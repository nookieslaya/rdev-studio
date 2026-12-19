import {installCommand} from '../command.js'
import css from '../../effects/flow/flow.css?raw'
import js from '../../effects/flow/flow.js?raw'

export function initFlow() {
  const find = selector => document.querySelector(selector)
  document.title = 'Flow · rdev/studio'
  find('h1').textContent = find('.crumb strong').textContent = 'Flow'
  find('.intro p').textContent = 'A ribbon of fine, glowing threads turns slowly behind your content.'
  find('.component-tag').textContent = '<rdev-flow>'
  find('.hint span').textContent = 'Move the sliders to shape the ribbon.'
  find('.stage').classList.add('flow-stage')
  const flow = document.createElement('rdev-flow')
  flow.innerHTML = '<h2>Calm seas for busy teams</h2>'
  find('#art').replaceWith(flow)
  const reset = find('#reset')
  const settings = find('.settings')
  const range = (label, name, min, max, value, step) => `<label class="range"><span>${label} <output></output></span><input name="${name}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`
  settings.innerHTML = range('Twist', 'twist', 0, 4, 1.6, .05) + range('Wave', 'wave', 0, 1, .45, .01) + range('Spread', 'spread', 0, 1, .35, .01) + range('Angle', 'angle', -45, 45, -12, 1) + range('Speed', 'speed', 0, 2, .55, .01) + `
    <div class="divider"></div>
    <label class="light-color">Start color<input name="--flow-from" type="color" value="#ff7a4d"></label>
    <label class="light-color">End color<input name="--flow-to" type="color" value="#9cc4ff"></label>
    <div class="divider"></div>`
  settings.append(reset)
  const inputs = [...settings.querySelectorAll('input')]
  const ranges = inputs.filter(input => input.type === 'range')
  const colors = inputs.filter(input => input.type === 'color')
  function update() {
    for (const input of ranges) {
      flow.setAttribute(input.name, input.value)
      input.closest('label').querySelector('output').value = input.value
      input.style.setProperty('--fill', (input.value - input.min) / (input.max - input.min) * 100 + '%')
    }
    for (const input of colors) flow.style.setProperty(input.name, input.value)
  }
  settings.addEventListener('input', update)
  reset.onclick = () => { for (const input of inputs) input.value = input.defaultValue; update() }
  update()
  return {
    'flow.css':css, 'flow.js':js,
    get Usage() { return `<!-- ${installCommand} -->
<script type="module">
  import '@rdev-studio/styles/flow'
</script>

<style>
  rdev-flow { padding: 120px 40px; background: #0b1220; color: #eef3fb; }
</style>

<rdev-flow
${ranges.map(input => `  ${input.name}="${input.value}"`).join('\n')}
  style="${colors.map(input => `${input.name}: ${input.value}`).join('; ')}"
>
  <h1>Calm seas for busy teams</h1>
</rdev-flow>` },
    get React() { return `import { Flow } from '@rdev-studio/styles/react'

const look = { padding: '120px 40px', background: '#0b1220', color: '#eef3fb' }

export default function Hero() {
  return (
    <Flow
${ranges.map(input => `      ${input.name}={${input.value}}`).join('\n')}
      style={{ ...look, ${colors.map(input => `'${input.name}': '${input.value}'`).join(', ')} }}
    >
      <h1>Calm seas for busy teams</h1>
    </Flow>
  )
}` }
  }
}
