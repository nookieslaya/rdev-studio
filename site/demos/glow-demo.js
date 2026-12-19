import {installCommand} from '../command.js'
import css from '../../effects/glow/glow.css?raw'
import js from '../../effects/glow/glow.js?raw'
import {glowCards, glowCard} from '../glow-cards.js'

export function initGlow() {
  const find = selector => document.querySelector(selector)
  document.title = 'Glow · rdev/studio'
  find('h1').textContent = find('.crumb strong').textContent = 'Glow'
  find('.intro p').textContent = 'A light follows the pointer along the edges of your cards and crosses from one to the next.'
  find('.component-tag').textContent = '<rdev-glow>'
  find('.hint span').textContent = 'Move the pointer between the cards, or drag a finger over them.'
  find('.stage').classList.add('glow-stage')
  const group = document.createElement('rdev-glow')
  find('#art').replaceWith(group)
  const reset = find('#reset')
  const settings = find('.settings')
  const range = (label, name, min, max, value, step = 1) => `<label class="range"><span>${label} <output></output></span><input name="${name}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`
  settings.innerHTML = range('Light size', 'size', 120, 520, 280, 10) + range('Edge width', 'width', 1, 4, 1.5, .5) + range('Light inside', 'fill', 0, 40, 10) + `
    <div class="divider"></div>
    <label class="toggle">A color for each card<input name="each" type="checkbox" role="switch" checked></label>
    <label class="light-color">Shared color<input name="color" type="color" value="#ff7a4d"></label>
    <div class="divider"></div>`
  settings.append(reset)
  const {size, width, fill, each, color} = Object.fromEntries([...settings.querySelectorAll('input')].map(input => [input.name, input]))
  const values = () => [['--glow-size', size.value + 'px'], ['--glow-width', width.value + 'px'], ['--glow-fill', String(fill.value / 100)], ...(each.checked ? [] : [['--glow-color', color.value]])]
  let colored
  function update() {
    if (colored !== each.checked) {
      colored = each.checked
      group.innerHTML = glowCards.map(card => glowCard(card, colored)).join('')
    }
    color.disabled = each.checked
    group.removeAttribute('style')
    for (const [name, value] of values()) group.style.setProperty(name, value)
    for (const [input, unit] of [[size, ' px'], [width, ' px'], [fill, '%']]) {
      input.closest('label').querySelector('output').value = input.value + unit
      input.setAttribute('aria-valuetext', input.value + unit)
      input.style.setProperty('--fill', (input.value - input.min) / (input.max - input.min) * 100 + '%')
    }
  }
  settings.addEventListener('input', update)
  reset.onclick = () => {
    for (const input of settings.querySelectorAll('input')) { input.value = input.defaultValue; input.checked = input.defaultChecked }
    update()
  }
  update()
  const styles = `.card { padding: 24px; border: 1px solid #2d3b57; border-radius: 16px; background: #131d31; color: #eef3fb; }`
  return {
    'glow.css':css, 'glow.js':js,
    get Usage() { return `<!-- ${installCommand} -->
<script type="module">
  import '@rdev-studio/styles/glow'
</script>

<style>
  ${styles}
</style>

<rdev-glow style="${values().map(pair => pair.join(': ')).join('; ')}">
${glowCards.map(([, title, text, tone]) => `  <article class="card"${each.checked ? ` style="--glow-color: ${tone}"` : ''}>
    <h3>${title}</h3>
    <p>${text}</p>
  </article>`).join('\n')}
</rdev-glow>` },
    get React() { return `import { Glow } from '@rdev-studio/styles/react'

const card = { padding: 24, border: '1px solid #2d3b57', borderRadius: 16, background: '#131d31', color: '#eef3fb' }

export default function Cards() {
  return (
    <Glow style={{ ${values().map(([name, value]) => `'${name}': '${value}'`).join(', ')} }}>
${glowCards.map(([, title, text, tone]) => `      <article style={{ ...card${each.checked ? `, '--glow-color': '${tone}'` : ''} } as object}>
        <h3>${title}</h3>
        <p>${text}</p>
      </article>`).join('\n')}
    </Glow>
  )
}`.replaceAll(' as object', '') }
  }
}
