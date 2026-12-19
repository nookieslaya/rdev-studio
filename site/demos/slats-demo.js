import {installCommand} from '../command.js'
import js from '../../effects/slats/slats.js?raw'
import css from '../../effects/slats/slats.css?raw'
import rect from '../../effects/photo-rect.js?raw'

export function initSlats() {
  document.title = 'Slats · rdev/studio'
  document.querySelector('.crumb strong').textContent = 'Slats'
  document.querySelector('h1').textContent = 'Slats'
  document.querySelector('.component-tag').textContent = '<rdev-slats>'
  document.querySelector('.intro p').textContent = 'Strips of the photo line up into a full picture, starting from the edge the pointer crosses.'
  document.querySelector('.hint span').textContent = 'Enter from any side, or touch the photo near an edge'
  document.querySelector('.stage').classList.add('slats-stage')
  const card = document.createElement('rdev-slats')
  card.innerHTML = '<img src="/photos/balloons.webp" width="960" height="640" alt="Hot air balloons at sunset">'
  document.querySelector('#art').replaceWith(card)
  const settings = document.querySelector('.settings')
  const reset = settings.querySelector('#reset')
  settings.innerHTML = `<div class="group">Strip layout</div>
    <div class="slat-options" role="group" aria-label="Strip orientation">
      <button value="vertical" aria-pressed="true">Vertical</button>
      <button value="horizontal" aria-pressed="false">Horizontal</button>
    </div>
    <label class="range"><span>Number of strips <output></output></span><input type="range" min="3" max="24" value="9"></label>
    <div class="divider"></div>`
  settings.append(reset)
  const count = settings.querySelector('input')
  function update(orientation) {
    card.setAttribute('orientation', orientation)
    card.setAttribute('count', count.value)
    for (const option of settings.querySelectorAll('.slat-options button')) option.setAttribute('aria-pressed', String(option.value === orientation))
    settings.querySelector('output').value = count.value
    count.style.setProperty('--fill', (count.value - count.min) / (count.max - count.min) * 100 + '%')
  }
  for (const option of settings.querySelectorAll('.slat-options button')) option.onclick = () => update(option.value)
  count.oninput = () => update(card.getAttribute('orientation'))
  reset.onclick = () => {count.value = count.defaultValue; update('vertical')}
  update('vertical')
  return {'slats.js':js, 'slats.css':css, 'photo-rect.js':rect, get Usage() { return `<!-- ${installCommand} -->
<script type="module">
  import '@rdev-studio/styles/slats'
</script>

<rdev-slats orientation="${card.getAttribute('orientation')}" count="${count.value}">
  <img src="./photo.webp" alt="Hot air balloons at sunset">
</rdev-slats>` }}
}
