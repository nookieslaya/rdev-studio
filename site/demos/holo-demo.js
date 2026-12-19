import {installCommand} from '../command.js'
import css from '../../effects/holo/holo.css?raw'
import js from '../../effects/holo/holo.js?raw'
import {holoCard, artArea} from '../holo-card.js'

const patterns = {cosmos:'Stardust', rainbow:'Rainbow bands', cracked:'Cracked mirror'}

export function initHolo() {
  const find = selector => document.querySelector(selector)
  document.title = 'Hologram · rdev/studio'
  find('h1').textContent = find('.crumb strong').textContent = 'Hologram'
  find('.intro p').textContent = 'The card tilts after the pointer while colors and glare slide across the foil. The steeper the angle, the more light the print catches.'
  find('.component-tag').textContent = '<rdev-holo>'
  find('.hint span').textContent = 'Move the pointer or a finger over the card. On a keyboard, use the arrow keys.'
  find('.stage').classList.add('holo-stage')
  const card = document.createElement('rdev-holo')
  card.innerHTML = holoCard
  find('#art').replaceWith(card)
  const reset = find('#reset')
  const settings = find('.settings')
  settings.innerHTML = `<label class="light-color">Foil pattern<select name="pattern">${Object.entries(patterns).map(([id, name]) => `<option value="${id}">${name}</option>`).join('')}</select></label>
    <label class="light-color">Foil area<select name="area"><option value="0">Whole card</option><option value="${artArea}">Artwork</option></select></label>
    <div class="divider"></div>
    <label class="range"><span>Foil strength <output></output></span><input name="strength" type="range" min="0" max="100" value="80"></label>
    <label class="range"><span>Tilt <output></output></span><input name="tilt" type="range" min="0" max="30" value="14"></label>`
  settings.append(reset)
  const controls = Object.fromEntries([...settings.querySelectorAll('input, select')].map(input => [input.name, input]))
  function update() {
    card.setAttribute('pattern', controls.pattern.value)
    card.setAttribute('tilt', controls.tilt.value)
    card.style.setProperty('--holo-strength', controls.strength.value / 100)
    card.style.setProperty('--holo-area', controls.area.value)
    for (const [input, unit] of [[controls.strength, '%'], [controls.tilt, '°']]) {
      input.closest('label').querySelector('output').value = input.value + unit
      input.setAttribute('aria-valuetext', input.value + unit)
      input.style.setProperty('--fill', input.value / input.max * 100 + '%')
    }
  }
  settings.addEventListener('input', update)
  reset.onclick = () => {
    controls.pattern.selectedIndex = controls.area.selectedIndex = 0
    for (const input of [controls.strength, controls.tilt]) input.value = input.defaultValue
    update()
  }
  update()
  const photo = `<img src="${location.origin}/photos/fox.webp" alt="Fox in tall grass" />`
  const area = () => controls.area.selectedIndex ? controls.area.value : ''
  return {
    'holo.css':css, 'holo.js':js,
    get Usage() { return `<!-- ${installCommand} -->\n<script type="module">import '@rdev-studio/styles/holo'</script>\n<rdev-holo pattern="${controls.pattern.value}" tilt="${controls.tilt.value}" style="width: min(100%, 20rem); border-radius: 14px; --holo-strength: ${controls.strength.value / 100}${area() && `; --holo-area: ${area()}`}">\n  ${photo}\n</rdev-holo>` },
    get React() { return `import { Holo } from '@rdev-studio/styles/react'\n\nexport default function Card() {\n  return (\n    <Holo pattern="${controls.pattern.value}" tilt={${controls.tilt.value}} strength={${controls.strength.value / 100}}${area() && ` area="${area()}"`} style={{width:'min(100%, 20rem)', borderRadius:14}}>\n      ${photo}\n    </Holo>\n  )\n}` }
  }
}
