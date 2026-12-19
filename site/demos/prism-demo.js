import {installCommand} from '../command.js'
import js from '../../effects/prism/prism.js?raw'
import rect from '../../effects/photo-rect.js?raw'
import css from '../../effects/prism/prism.css?raw'

export function initPrism() {
  document.title = 'Prism · rdev/studio'
  document.querySelector('.crumb strong').textContent = 'Prism'
  document.querySelector('h1').textContent = 'Prism'
  document.querySelector('.component-tag').textContent = '<rdev-prism>'
  document.querySelector('.intro p').textContent = 'Seven glass facets shift the lines of the photo and split the light behind the pointer.'
  document.querySelector('.hint span').textContent = 'Move over the photo with a finger, the pointer or the arrow keys'
  document.querySelector('.stage').classList.add('prism-stage')
  const card = document.createElement('rdev-prism')
  card.innerHTML = '<img src="/photos/jellyfish.webp" width="960" height="640" alt="Glowing jellyfish">'
  document.querySelector('#art').replaceWith(card)

  const settings = document.querySelector('.settings')
  const reset = settings.querySelector('#reset')
  settings.innerHTML = `
    <div class="group">Glass</div>
    <label class="range"><span>Band width <output></output></span><input type="range" name="band" min="35" max="180" value="100"></label>
    <label class="range"><span>Line angle <output></output></span><input type="range" name="angle" min="0" max="360" value="22" step="1"></label>
    <label class="range"><span>Refraction <output></output></span><input type="range" name="depth" min="0" max="50" value="18"></label>
    <div class="divider"></div>
    <label class="toggle">Color spectrum<input type="checkbox" role="switch" checked></label>
    <div class="divider"></div>`
  settings.append(reset)
  const spectrum = settings.querySelector('[role=switch]')
  function update() {
    for (const input of settings.querySelectorAll('[type=range]')) {
      card.setAttribute(input.name, input.value)
      const displayValue = input.value + (input.name === 'angle' ? '°' : ' px')
      input.closest('label').querySelector('output').value = displayValue
      input.setAttribute('aria-valuetext', displayValue)
      input.style.setProperty('--fill', (input.value - input.min) / (input.max - input.min) * 100 + '%')
    }
    card.toggleAttribute('no-spectrum', !spectrum.checked)
  }
  settings.addEventListener('focusin', () => card.setAttribute('preview', ''))
  settings.addEventListener('focusout', event => {
    if (!settings.contains(event.relatedTarget)) card.removeAttribute('preview')
  })
  card.addEventListener('pointerenter', () => card.removeAttribute('preview'))
  settings.addEventListener('input', () => {
    card.setAttribute('preview', '')
    update()
  })
  reset.onclick = () => {
    settings.querySelectorAll('[type=range]').forEach(input => {input.value = input.defaultValue})
    spectrum.checked = true
    update()
  }
  update()
  return {'prism.js': js, 'prism.css': css, 'photo-rect.js': rect, 'Usage': `<!-- ${installCommand} -->
<script type="module">
  import '@rdev-studio/styles/prism'
</script>

<rdev-prism band="100" angle="22" depth="18">
  <img src="./photo.webp" alt="Architecture">
</rdev-prism>`}
}
