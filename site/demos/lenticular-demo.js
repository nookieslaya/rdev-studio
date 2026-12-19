import {installCommand} from '../command.js'
import css from '../../effects/lenticular/lenticular.css?raw'
import js from '../../effects/lenticular/lenticular.js?raw'

export function initLenticular() {
  const find = selector => document.querySelector(selector)
  document.title = 'Lenticular · rdev/studio'
  find('h1').textContent = find('.crumb strong').textContent = 'Lenticular'
  find('.intro p').textContent = 'Two photos interlace under the lenses. Moving the pointer along the chosen axis changes the angle you view the print from.'
  find('.component-tag').textContent = '<rdev-lenticular>'
  find('.hint span').textContent = 'Move the pointer or a finger along the chosen axis. On a keyboard, use the arrow keys.'
  find('.stage').classList.add('lenticular-stage')
  const card = document.createElement('rdev-lenticular')
  const images = `<img src="${location.origin}/photos/balloons.webp" alt="Hot air balloons at sunset" />
  <img slot="back" src="${location.origin}/photos/milky-way.webp" alt="Milky Way over rocks" />`
  card.innerHTML = images
  find('#art').replaceWith(card)
  const reset = find('#reset')
  find('.settings').innerHTML = '<label class="light-color">Direction<select><option value="auto">Automatic</option><option value="horizontal">Left–right</option><option value="vertical">Top–bottom</option></select></label><label class="range"><span>Lens pitch <output></output></span><input type="range" min="2" max="16" value="6"></label>'
  find('.settings').append(reset)
  const slider = find('.settings input')
  const axis = find('.settings select')
  function update() {
    card.setAttribute('orientation', axis.value)
    card.style.setProperty('--lenticular-pitch', slider.value + 'px')
    slider.style.setProperty('--fill', (slider.value - 2) / 14 * 100 + '%')
    find('.settings output').value = slider.value + ' px'
  }
  axis.addEventListener('change', update)
  slider.addEventListener('input', update)
  reset.onclick = () => { slider.value = slider.defaultValue; axis.value = 'auto'; update() }
  update()
  return {
    'lenticular.css':css, 'lenticular.js':js,
    get Usage() { return `<!-- ${installCommand} -->\n<script type="module">import '@rdev-studio/styles/lenticular'</script>\n<rdev-lenticular orientation="${axis.value}" style="width: min(100%, 28rem); --lenticular-pitch: ${slider.value}px">\n  ${images}\n</rdev-lenticular>` },
    get React() { return `import { Lenticular } from '@rdev-studio/styles/react'\n\nexport default function Card() {\n  return (<Lenticular orientation="${axis.value}" style={{width:'min(100%, 28rem)', '--lenticular-pitch':'${slider.value}px'}}>\n  ${images}\n  </Lenticular>)\n}` }
  }
}
