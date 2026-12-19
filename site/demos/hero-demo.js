import {installCommand} from '../command.js'
import { fitFan } from '../fit-fan.js'
import markup from '../../examples/hero/hero.html?raw'
import css from '../../examples/hero/hero.css?raw'
import '../../examples/hero/hero.css'

export function initHero() {
  const find = selector => document.querySelector(selector)
  document.title = 'Card Fan Hero · rdev/studio'
  find('h1').textContent = find('.crumb strong').textContent = 'Card Fan Hero'
  find('.intro p').textContent = 'The opening section of our home page as a template. Five cards open like a hand, and one light runs across all of them. It is built from Card Fan and Hologram.'
  find('.component-tag').textContent = 'HTML / React'
  find('.hint span').textContent = 'Move the pointer across the cards. On a phone, scroll the page.'
  find('.stage').classList.add('fan-stage')
  // The page already has its own main heading.
  find('#art').outerHTML = markup.replaceAll('h1>', 'h2>')
  const hero = find('.fan-hero')
  hero.addEventListener('click', event => { if (event.target.closest('a')) event.preventDefault() })
  const reset = find('#reset')
  const settings = find('.settings')
  settings.innerHTML = `<label class="range"><span>Fan angle <output></output></span><input name="step" type="range" min="4" max="18" value="12"></label>
    <label class="range"><span>Card width <output></output></span><input name="card" type="range" min="40" max="320" value="160"></label>
    <div class="divider"></div>
    <label class="light-color">Background<input name="background" data-hero type="color" value="#0b1220"></label>
    <label class="light-color">Light<input name="glow" type="color" value="#2b4a96"></label>
    <label class="light-color">Accent<input name="accent" data-hero type="color" value="#ff7a4d"></label>
    <div class="divider"></div>`
  settings.append(reset)
  const inputs = [...settings.querySelectorAll('input')]
  const property = input => (input.hasAttribute('data-hero') ? '--hero-' : '--fan-') + input.name
  const value = input => input.value + ({step:'deg', card:'px'}[input.name] ?? '')
  function update() {
    for (const input of inputs) {
      hero.style.setProperty(property(input), value(input))
      if (input.type !== 'range') continue
      input.closest('label').querySelector('output').value = input.value + (input.name === 'step' ? '°' : ' px')
      input.style.setProperty('--fill', (input.value - input.min) / (input.max - input.min) * 100 + '%')
    }
  }
  settings.addEventListener('input', update)
  reset.onclick = () => { for (const input of inputs) input.value = input.defaultValue; resetWidth(); update() }
  const resetWidth = fitFan(find('.stage'), settings.querySelector('[name=step]'), settings.querySelector('[name=card]'))
  update()
  // Keep the responsive card width unless the visitor changed it.
  const changed = () => inputs.filter(input => input.value !== input.defaultValue)
  const html = () => markup.trim().replaceAll('src="/', `src="${location.origin}/`)
  return {
    'hero.css':css,
    get Usage() {
      const style = changed().map(input => `${property(input)}: ${value(input)}`).join('; ')
      return `<!-- ${installCommand} -->\n<style>\n${css}</style>\n${html().replace('class="fan-hero"', `class="fan-hero"${style && ` style="${style}"`}`)}\n<script type="module">\nimport '@rdev-studio/styles/card-fan'\nimport '@rdev-studio/styles/holo'\n</script>`
    },
    get React() {
      const style = changed().map(input => `'${property(input)}': '${value(input)}'`).join(', ')
      const jsx = html().replaceAll('rdev-holo', 'Holo').replaceAll('rdev-card-fan', 'CardFan').replaceAll('class=', 'className=').replaceAll('tabindex="-1"', 'tabIndex={-1}')
        .replace(/<img([^>]+)>/g, '<img$1 />')
        .replace('className="fan-hero"', `className="fan-hero"${style && ` style={{${style}}}`}`)
      return `import { CardFan, Holo } from '@rdev-studio/styles/react'\nimport './hero.css'\n\nexport default function Hero() {\n  return (\n    ${jsx.replaceAll('\n', '\n    ')}\n  )\n}`
    }
  }
}
