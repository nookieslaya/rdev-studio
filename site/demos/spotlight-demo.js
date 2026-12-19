import {installCommand} from '../command.js'
import js from '../../effects/spotlight/spotlight.js?raw'
import css from '../../effects/spotlight/spotlight.css?raw'

export function initSpotlight() {
  document.title = 'Spotlight · rdev/studio'
  document.querySelector('.crumb strong').textContent = 'Spotlight'
  document.querySelector('h1').textContent = 'Spotlight'
  document.querySelector('.component-tag').textContent = '<rdev-spotlight>'
  document.querySelector('.intro p').textContent = 'Move the light across the text. Letters change color where the beam falls.'
  document.querySelector('.hint span').textContent = 'Move the pointer or a finger over the text'
  const stage = document.querySelector('.stage')
  stage.classList.add('spotlight-stage')
  const sample = document.createElement('rdev-spotlight')
  sample.className = 'spotlight-sample'
  sample.tabIndex = 0
  sample.innerHTML = 'Light<br>and shade.'
  document.querySelector('#art').replaceWith(sample)

  const settings = document.querySelector('.settings')
  const reset = settings.querySelector('#reset')
  settings.innerHTML = `
    <div class="group">Light beam</div>
    <label class="range"><span>Radius <output></output></span><input name="radius" type="range" min="24" max="220" value="100"></label>
    <label class="range"><span>Edge softness <output></output></span><input name="softness" type="range" min="0" max="100" value="35"></label>
    <div class="divider"></div>
    <label class="light-color">Light color <input type="color" value="#bcff85"></label>
    <div class="divider"></div>`
  settings.append(reset)

  const units = {radius: 'px', softness: '%'}
  const color = settings.querySelector('[type=color]')
  function update() {
    for (const input of settings.querySelectorAll('[type=range]')) {
      const value = input.value + units[input.name]
      sample.style.setProperty('--spotlight-' + input.name, value)
      input.closest('label').querySelector('output').value = value
      input.style.setProperty('--fill', (input.value - input.min) / (input.max - input.min) * 100 + '%')
    }
    sample.style.setProperty('--spotlight-color', color.value)
  }
  settings.addEventListener('input', update)
  reset.onclick = () => {
    for (const input of settings.querySelectorAll('input')) input.value = input.defaultValue
    update()
  }
  update()
  return {
    'spotlight.js': js,
    'spotlight.css': css,
    'Usage': `<!-- In your app folder:
${installCommand}
-->

<script type="module">
  import '@rdev-studio/styles/spotlight'
</script>

<rdev-spotlight style="--spotlight-color: #167448; --spotlight-ink: #36463b">
  <h2>Light and shade.</h2>
</rdev-spotlight>`
  }
}
