import {installCommand} from '../command.js'
import css from '../../effects/autoplay/autoplay.css?raw'
import js from '../../effects/autoplay/autoplay.js?raw'

// [name, label, min, max, start, values to visit]
const filters = [['brightness', 'Brightness', .4, 1.6, 1, '1.35 0.7'], ['contrast', 'Contrast', .4, 1.8, 1, '1.5 0.75'], ['saturate', 'Saturation', 0, 2, 1, '1.8 0.2']]

export function initAutoplay() {
  const find = selector => document.querySelector(selector)
  document.title = 'Autoplay · rdev/studio'
  find('h1').textContent = find('.crumb strong').textContent = 'Autoplay'
  find('.intro p').textContent = 'A drawn pointer moves your sliders to show what they do, and steps aside when someone takes over.'
  find('.component-tag').textContent = '<rdev-autoplay>'
  find('.hint span').textContent = 'Watch the pointer, then move a slider yourself.'
  find('.stage').classList.add('autoplay-stage')
  const demo = document.createElement('div')
  demo.className = 'autoplay-demo'
  demo.innerHTML = `<img src="/photos/lorikeet.webp" alt="Rainbow lorikeet"><rdev-autoplay label="rdev">${filters.map(([name, label, min, max, value, stops]) =>
    `<label class="range"><span>${label} <output></output></span><input name="${name}" type="range" min="${min}" max="${max}" step="0.01" value="${value}" data-autoplay="${stops}"></label>`).join('')}</rdev-autoplay>`
  find('#art').replaceWith(demo)
  const autoplay = demo.querySelector('rdev-autoplay')
  const sliders = [...demo.querySelectorAll('input')]
  function paint() {
    for (const input of sliders) {
      input.closest('label').querySelector('output').value = input.value
      input.style.setProperty('--fill', (input.value - input.min) / (input.max - input.min) * 100 + '%')
    }
    demo.querySelector('img').style.filter = sliders.map(input => `${input.name}(${input.value})`).join(' ')
  }
  autoplay.addEventListener('input', paint)
  paint()

  const reset = find('#reset')
  const settings = find('.settings')
  settings.innerHTML = `<label class="text-setting">Label<input name="label" type="text" maxlength="24" value="rdev"></label>
    <label class="light-color">Color<input name="color" type="color" value="#ff7a4d"></label>
    <div class="divider"></div>`
  settings.append(reset)
  const [label, color] = settings.querySelectorAll('input')
  function update() {
    autoplay.setAttribute('label', label.value || 'rdev')
    autoplay.style.setProperty('--rdev-accent', color.value)
  }
  settings.addEventListener('input', update)
  reset.onclick = () => {
    for (const input of [label, color, ...sliders]) input.value = input.defaultValue
    update()
    paint()
  }
  update()
  const name = () => (label.value || 'rdev').replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  return {
    'autoplay.css':css, 'autoplay.js':js,
    get Usage() { return `<!-- ${installCommand} -->
<script type="module">
  import '@rdev-studio/styles/autoplay'

  const photo = document.querySelector('#photo')
  const sliders = document.querySelector('rdev-autoplay')
  sliders.addEventListener('input', event => {
    photo.style.filter = \`brightness(\${event.target.value})\`
  })
</script>

<img id="photo" src="lorikeet.webp" alt="Rainbow lorikeet">

<rdev-autoplay label="${name()}" style="--rdev-accent: ${color.value}">
  <label>
    Brightness
    <input type="range" min="0.4" max="1.6" step="0.01" value="1" data-autoplay="1.35 0.7">
  </label>
</rdev-autoplay>` },
    get React() { return `import { useState } from 'react'
import { Autoplay } from '@rdev-studio/styles/react'

export default function Photo() {
  const [brightness, setBrightness] = useState(1)
  return (
    <>
      <img src="/lorikeet.webp" alt="Rainbow lorikeet" style={{ filter: \`brightness(\${brightness})\` }} />
      <Autoplay label="${name()}" style={{ '--rdev-accent': '${color.value}' }}>
        <label>
          Brightness
          <input type="range" min="0.4" max="1.6" step="0.01" value={brightness}
            data-autoplay="1.35 0.7" onChange={event => setBrightness(Number(event.target.value))} />
        </label>
      </Autoplay>
    </>
  )
}` }
  }
}
