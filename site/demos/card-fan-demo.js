import {installCommand} from '../command.js'
import { fitFan } from '../fit-fan.js'
import css from '../../effects/card-fan/card-fan.css?raw'
import js from '../../effects/card-fan/card-fan.js?raw'

const photos = [['aurora', 'Aurora over a forest', 'rainbow'], ['wave', 'Ocean wave in the sun', 'cosmos'], ['tiger', 'Tiger up close', 'cosmos'], ['lorikeet', 'Rainbow lorikeet', 'rainbow'], ['jellyfish', 'Glowing jellyfish', 'cosmos']]

export function initCardFan() {
  const find = selector => document.querySelector(selector)
  document.title = 'Card Fan · rdev/studio'
  find('h1').textContent = find('.crumb strong').textContent = 'Card Fan'
  find('.intro p').textContent = 'Cards open like a hand. One light runs across all of them, and each foil catches it at its own angle.'
  find('.component-tag').textContent = '<rdev-card-fan>'
  find('.hint span').textContent = 'Move the pointer across the cards. On a phone, scroll the page.'
  find('.stage').classList.add('fan-stage', 'card-fan-stage')
  const fan = document.createElement('rdev-card-fan')
  fan.innerHTML = photos.map(([name, alt, foil]) => `<rdev-holo pattern="${foil}"><img src="/photos/${name}.webp" alt="${alt}"></rdev-holo>`).join('')
  find('#art').replaceWith(fan)
  const reset = find('#reset')
  const settings = find('.settings')
  settings.innerHTML = `<label class="range"><span>Fan angle <output></output></span><input name="step" type="range" min="4" max="18" value="12"></label>
    <label class="range"><span>Card width <output></output></span><input name="card" type="range" min="40" max="280" value="200"></label>
    <div class="divider"></div>
    <label class="toggle">Follow the pointer across the page<input name="track" type="checkbox" role="switch"></label>
    <label class="light-color">Light behind the cards<input name="glow" type="color" value="#2b4a96"></label>
    <div class="divider"></div>`
  settings.append(reset)
  const [step, card, track, glow] = settings.querySelectorAll('input')
  function update() {
    for (const [input, unit, label] of [[step, 'deg', '°'], [card, 'px', ' px']]) {
      fan.style.setProperty('--fan-' + input.name, input.value + unit)
      input.closest('label').querySelector('output').value = input.value + label
      input.setAttribute('aria-valuetext', input.value + label)
      input.style.setProperty('--fill', (input.value - input.min) / (input.max - input.min) * 100 + '%')
    }
    fan.style.setProperty('--fan-glow', glow.value)
    track.checked ? fan.setAttribute('track', 'page') : fan.removeAttribute('track')
  }
  settings.addEventListener('input', update)
  reset.onclick = () => { step.value = step.defaultValue; card.value = card.defaultValue; glow.value = glow.defaultValue; track.checked = false; resetWidth(); update() }
  const resetWidth = fitFan(find('.stage'), step, card)
  update()
  const source = name => `${location.origin}/photos/${name}.webp`
  return {
    'card-fan.css':css, 'card-fan.js':js,
    get Usage() { return `<!-- ${installCommand} -->
<script type="module">
  import '@rdev-studio/styles/card-fan'
  import '@rdev-studio/styles/holo'
</script>

<style>
  rdev-card-fan rdev-holo { border-radius: 12px; }
  rdev-card-fan img { aspect-ratio: 5 / 7; object-fit: cover; }
</style>

<rdev-card-fan${track.checked ? ' track="page"' : ''} style="--fan-step: ${step.value}deg; --fan-card: ${card.value}px; --fan-glow: ${glow.value}">
${photos.map(([name, alt, foil]) => `  <rdev-holo pattern="${foil}"><img src="${source(name)}" alt="${alt}"></rdev-holo>`).join('\n')}
</rdev-card-fan>` },
    get React() { return `import { CardFan, Holo } from '@rdev-studio/styles/react'

const photo = { aspectRatio: '5 / 7', objectFit: 'cover' }

export default function Cards() {
  return (
    <CardFan${track.checked ? ' track="page"' : ''} style={{ '--fan-step': '${step.value}deg', '--fan-card': '${card.value}px', '--fan-glow': '${glow.value}' }}>
${photos.map(([name, alt, foil]) => `      <Holo pattern="${foil}" style={{ borderRadius: 12 }}><img src="${source(name)}" alt="${alt}" style={photo} /></Holo>`).join('\n')}
    </CardFan>
  )
}` }
  }
}
