import {installCommand} from '../command.js'
import js from '../../effects/diorama/diorama.js?raw'
import css from '../../effects/diorama/diorama.css?raw'

export function initDiorama() {
  document.title = 'Diorama · rdev/studio'
  document.querySelector('.crumb strong').textContent = 'Diorama'
  document.querySelector('h1').textContent = 'Diorama'
  document.querySelector('.component-tag').textContent = '<rdev-diorama>'
  document.querySelector('.intro p').textContent = 'Move light across the photo. Bright and dark areas shift against each other as in a carved relief.'
  document.querySelector('.hint span').textContent = 'Move over the photo with a finger, the pointer or the arrow keys'
  document.querySelector('.stage').classList.add('diorama-stage')
  const card = document.createElement('rdev-diorama')
  card.innerHTML = '<img src="/photos/eruption.webp" width="960" height="640" alt="Ash cloud above a volcano">'
  document.querySelector('#art').replaceWith(card)

  const settings = document.querySelector('.settings')
  const reset = settings.querySelector('#reset')
  settings.innerHTML = `
    <div class="group">Relief</div>
    <label class="range"><span>Tilt <output></output></span><input type="range" name="tilt" min="0" max="30" value="14"></label>
    <label class="range"><span>Relief depth <output></output></span><input type="range" name="depth" min="0" max="50" value="24"></label>
    <div class="divider"></div>`
  settings.append(reset)
  function update() {
    for (const input of settings.querySelectorAll('[type=range]')) {
      card.setAttribute(input.name, input.value)
      const displayValue = input.value + (input.name === 'tilt' ? '°' : ' px')
      input.closest('label').querySelector('output').value = displayValue
      input.setAttribute('aria-valuetext', displayValue)
      input.style.setProperty('--fill', (input.value - input.min) / (input.max - input.min) * 100 + '%')
    }
  }
  settings.addEventListener('input', update)
  reset.onclick = () => {
    settings.querySelectorAll('[type=range]').forEach(input => {input.value = input.defaultValue})
    update()
  }
  update()
  return {'diorama.js': js, 'diorama.css': css, get Usage() { return `<!-- ${installCommand} -->
<script type="module">
  import '@rdev-studio/styles/diorama'
</script>

<rdev-diorama tilt="${card.getAttribute('tilt')}" depth="${card.getAttribute('depth')}">
  <img src="./photo.webp" alt="Forest">
</rdev-diorama>` }, get React() { return `import { Diorama } from '@rdev-studio/styles/react'

export default function Photo() {
  return (
    <Diorama tilt={${card.getAttribute('tilt')}} depth={${card.getAttribute('depth')}}>
      <img src="/photo.webp" alt="Forest" />
    </Diorama>
  )
}` }}
}
