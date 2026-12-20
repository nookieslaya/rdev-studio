import {colorControl} from './color-control.js'
import {installCommand} from '../command.js'
import css from '../../effects/aperture/aperture.css?raw'
import js from '../../effects/aperture/aperture.js?raw'

export function initAperture() {
  const find = selector => document.querySelector(selector)
  document.title = 'Aperture · rdev/studio'
  find('h1').textContent = find('.crumb strong').textContent = 'Aperture'
  find('.intro p').textContent = 'Six graphite blades close for a moment. When they part again, a second photo appears in the opening.'
  find('.component-tag').textContent = '<rdev-aperture>'
  find('.hint span').textContent = 'Hover over the photo. A click, a touch or Enter switches the view.'
  find('.stage').classList.add('aperture-stage')
  const card = document.createElement('rdev-aperture')
  const images = `<img src="${location.origin}/photos/volcano.webp" alt="Volcano at dawn" />
  <img slot="back" src="${location.origin}/photos/jellyfish.webp" alt="Glowing jellyfish" />`
  card.innerHTML = images
  find('#art').replaceWith(card)
  const reset = find('#reset')
  find('.settings').innerHTML = '<label class="range"><span>Cycle time <output></output></span><input type="range" min="100" max="1200" value="680"></label>'
  find('.settings').append(reset)
  const slider = find('.settings input')
  const color = colorControl(card, 'Blades', '#303438')
  function update() {
    card.setAttribute('duration', slider.value)
    slider.style.setProperty('--fill', (slider.value - 100) / 1100 * 100 + '%')
    find('.settings output').value = slider.value + ' ms'
  }
  slider.addEventListener('input', update)
  reset.onclick = () => { slider.value = slider.defaultValue; update() }
  update()
  return {
    'aperture.css':css, 'aperture.js':js,
    get Usage() { return `<!-- ${installCommand} -->\n<script type="module">import '@rdev-studio/styles/aperture'</script>\n<rdev-aperture duration="${slider.value}" style="width: min(100%, 28rem)${color.css}">\n  ${images}\n</rdev-aperture>` },
    get React() { return `import { Aperture } from '@rdev-studio/styles/react'\n\nexport default function Card() {\n  return (<Aperture${color.react} duration={${slider.value}} style={{width:'min(100%, 28rem)'}}>\n  ${images}\n  </Aperture>)\n}` }
  }
}
