import {installCommand} from '../command.js'
import js from '../../effects/raster/raster.js?raw'
import rect from '../../effects/photo-rect.js?raw'
import css from '../../effects/raster/raster.css?raw'

export function initRaster() {
  document.title = 'Raster · rdev/studio'
  document.querySelector('.crumb strong').textContent = 'Raster'
  document.querySelector('h1').textContent = 'Raster'
  document.querySelector('.component-tag').textContent = '<rdev-raster>'
  document.querySelector('.intro p').textContent = 'The photo breaks into pixels under the pointer. A short trail follows your hand and slowly comes back into focus.'
  document.querySelector('.hint span').textContent = 'Move over the photo with a finger, the pointer or the arrow keys'
  document.querySelector('.stage').classList.add('raster-stage')
  const card = document.createElement('rdev-raster')
  card.innerHTML = '<img src="/photos/lorikeet.webp" width="960" height="640" alt="Rainbow lorikeet">'
  document.querySelector('#art').replaceWith(card)

  const settings = document.querySelector('.settings')
  const reset = settings.querySelector('#reset')
  settings.innerHTML = `
    <div class="group">Mosaic</div>
    <label class="range"><span>Pixel size <output></output></span><input type="range" name="cell" min="4" max="32" value="12"></label>
    <label class="range"><span>Trail radius <output></output></span><input type="range" name="radius" min="24" max="140" value="68"></label>
    <div class="divider"></div>`
  settings.append(reset)
  function update() {
    for (const input of settings.querySelectorAll('[type=range]')) {
      card.setAttribute(input.name, input.value)
      const displayValue = `${input.value} px`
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
  return {'raster.js': js, 'raster.css': css, 'photo-rect.js': rect, get Usage() { return `<!-- ${installCommand} -->
<script type="module">
  import '@rdev-studio/styles/raster'
</script>

<rdev-raster cell="${card.getAttribute('cell')}" radius="${card.getAttribute('radius')}">
  <img src="./photo.webp" alt="Rainbow lorikeet">
</rdev-raster>` }, get React() { return `import { Raster } from '@rdev-studio/styles/react'

export default function Photo() {
  return (
    <Raster cell={${card.getAttribute('cell')}} radius={${card.getAttribute('radius')}}>
      <img src="/photo.webp" alt="Rainbow lorikeet" />
    </Raster>
  )
}` }}
}
