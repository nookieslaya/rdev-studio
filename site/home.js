import {effectUrl, galleryUrl} from './routes.js'
import {effects, effectCount, categories, dockLinks, colors, deck} from './catalog.js'
import {highlight, codeLines, languageOf} from './highlight.js'
import {icon} from './icons.js'
import {play} from './play.js'
import {connectCopy} from './copy.js'

const find = selector => document.querySelector(selector)
const photo = (name, alt, attributes = '') => `<img src="/photos/${name}.webp" alt="${alt}" ${attributes}>`

// The cards of the opening fan, from left to right.
const fan = [['slats', 'balloons', 'rainbow'], ['prism', 'jellyfish', 'cosmos'], ['diorama', 'eruption', 'cosmos'], ['fragment', 'cabin-2x', 'rainbow'], ['raster', 'lorikeet', 'cosmos']]
function connectHero() {
  const card = ([slug, image, foil]) => `<a href="${effectUrl(slug)}"><rdev-holo tabindex="-1" pattern="${foil}"><div class="hero-card">${photo(image, '')}<strong>${effects.find(effect => effect.slug === slug).title}</strong></div></rdev-holo></a>`
  find('rdev-card-fan').innerHTML = fan.map(card).join('')
}

const frameworks = {
  HTML:[`<script type="module" src="./lib/index.js"></script>\n\n<rdev-slats count="9">\n  <img src="balloons.webp" alt="Hot air balloons">\n</rdev-slats>`, 'Copy the lib folder to your server. No bundler needed.'],
  React:[`import { Slats } from '@rdev-studio/styles/react'\n\nexport default function Photo() {\n  return (\n    <Slats count={9}>\n      <img src="/balloons.webp" alt="Hot air balloons" />\n    </Slats>\n  )\n}`, 'Ready components with TypeScript types for React 18 and 19.'],
  Vue:[`<script setup>\nimport '@rdev-studio/styles/slats'\n</script>\n\n<template>\n  <rdev-slats count="9">\n    <img src="/balloons.webp" alt="Hot air balloons">\n  </rdev-slats>\n</template>`, 'Mark rdev-* tags as custom elements in your Vue config (isCustomElement).'],
  Svelte:[`<script>\n  import '@rdev-studio/styles/slats'\n</script>\n\n<rdev-slats count="9">\n  <img src="/balloons.webp" alt="Hot air balloons">\n</rdev-slats>`, 'Works right away, with no extra setup.']
}
function connectFrameworks() {
  const list = find('.frameworks')
  const names = Object.keys(frameworks)
  const tabs = names.map((name, index) => {
    const tab = document.createElement('button')
    Object.assign(tab, {type:'button', role:'tab', id:'framework-' + name, textContent:name})
    tab.setAttribute('aria-controls', 'framework-code')
    tab.addEventListener('click', () => select(index))
    tab.addEventListener('keydown', event => {
      const next = {ArrowLeft:index - 1, ArrowRight:index + 1, Home:0, End:names.length - 1}[event.key]
      if (next === undefined) return
      event.preventDefault()
      const target = (next + names.length) % names.length
      select(target)
      tabs[target].focus()
    })
    list.append(tab)
    return tab
  })
  function select(active) {
    tabs.forEach((tab, index) => { tab.ariaSelected = String(index === active); tab.tabIndex = index === active ? 0 : -1 })
    const [code, note] = frameworks[names[active]]
    const file = {HTML:'index.html', React:'Photo.jsx', Vue:'Photo.vue', Svelte:'Photo.svelte'}[names[active]]
    find('.native .code-file span').textContent = file
    highlight(find('#framework-code code'), code, languageOf(file))
    find('#framework-code').setAttribute('aria-labelledby', tabs[active].id)
    find('.framework-note').textContent = note
  }
  connectCopy(find('.native .copy-example'), find('#framework-code code'))
  select(0)
  find('.native-live').innerHTML = `<rdev-slats count="9">${photo('balloons', 'Hot air balloons at sunset')}</rdev-slats>`
}

function connectStudio() {
  const flow = find('.studio rdev-flow')
  const code = find('.studio code')
  const inputs = [...document.querySelectorAll('.studio input')]
  const settings = inputs.map(({name, value, type}) => type === 'range' ? `  ${name}="${value}"` : name === '--flow-from' ? `  style="${name}: ${value};` : `         ${name}: ${value}"`)
  const lines = codeLines(['<script type="module" src="./lib/flow.js"></script>', '', '<rdev-flow', ...settings, '>',
    '  <h1>Calm seas for busy teams</h1>', '  <p>Keep projects and plans in one place.</p>', '</rdev-flow>'].join('\n'))
  code.append(...lines)
  let active
  inputs.forEach((input, index) => {
    const line = lines[index + 3]
    const number = line.querySelector('.code-number')
    line.classList.add('is-setting')
    // Only the changed number is written, the rest of the code stays in place.
    function update() {
      const {name, value, min, max} = input
      if (input.type === 'color') {
        flow.style.setProperty(name, value)
        number.textContent = value
        return
      }
      flow.setAttribute(name, value)
      input.closest('label').querySelector('output').value = value
      number.textContent = `"${value}"`
      input.style.setProperty('--fill', (value - min) / (max - min) * 100 + '%')
    }
    input.addEventListener('input', () => {
      update()
      active?.classList.remove('is-editing')
      line.classList.add('is-editing')
      active = line
    })
    update()
  })
  connectCopy(find('.studio .copy-example'), code)
}

const groups = {
  photo:['Depth, glass, print and foil on a single photo.', `<rdev-diorama>${photo('eruption', 'Ash cloud above a volcano')}</rdev-diorama>`],
  photos:['Drag a photo carousel or turn a page.', `<rdev-peel>${photo('sun-parrot', 'Sun parakeet')}${photo('fox', '', 'slot="back"')}</rdev-peel>`],
  cards:['Swipe a stack, spin a ring or flip a badge.', `<rdev-stack spread="9">${deck}</rdev-stack>`],
  text:['Split letters, rotate words and count up numbers.', '<rdev-echo class="echo-sample">Reverb.</rdev-echo>'],
  backgrounds:['Stir ink, steer light beams or explore terrain.', '<rdev-aurora>After dark.</rdev-aurora>'],
  navigation:['Magnify shortcuts or slide a highlight between links.', `<rdev-dock>${dockLinks(effectUrl)}</rdev-dock>`],
  cursor:['Follow the pointer with photographs and labels.', '<rdev-trail class="cursor-sample"><img src="/photos/tiger.webp" alt=""><img src="/photos/wave.webp" alt=""><img src="/photos/fox.webp" alt=""><img src="/photos/eruption.webp" alt=""></rdev-trail>'],
  buttons:['Roll a label, confirm a hold or trace an outline.', '<rdev-roll class="norda-action"><button type="button">Browse prints</button></rdev-roll>'],
  interface:['Scroll through chapters, expand tiles and stack cards.', '<rdev-fold class="interface-sample"><details open><summary>Can I come alone?</summary><p>Yes, about half of our guests do.</p></details></rdev-fold><rdev-spill class="norda-action"><button type="button">Save a place</button></rdev-spill>'],
  forms:['Trace a checkmark or slide through a scale.', `<div class="tile-form"><label>Gallery title<rdev-signature><input type="search" placeholder="e.g. Sunset over the dunes"></rdev-signature></label>
    <fieldset><legend>Format</legend><rdev-magnet><label><input type="radio" name="format" checked> WebP</label><label><input type="radio" name="format"> AVIF</label><label><input type="radio" name="format"> PNG</label></rdev-magnet></fieldset>
    <label>Quality<rdev-scale><input type="range" value="72"></rdev-scale></label>
    <label class="tile-check"><rdev-check-trace><input type="checkbox" checked></rdev-check-trace>Add captions</label></div>`],
}
function connectGroups() {
  find('.group-grid').innerHTML = Object.entries(groups).map(([id, [text, live]]) => `<article class="group-card" data-group="${id}"><div class="group-live">${live}</div>
    <a href="${galleryUrl({category:id})}"><h3>${categories[id]}<small>${effects.filter(effect => effect.category === id).length}</small></h3><p>${text}</p>${icon('forward')}</a></article>`).join('')
  find('.group-grid').querySelectorAll('rdev-dock > a').forEach((link, i) => link.style.setProperty('--dock-item', colors[i]))
  // Each preview shows its movement once, when most of it is visible.
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) if (isIntersecting) { observer.unobserve(target); play(target) }
  }, {threshold:.8})
  document.addEventListener('page-shown', () => {
    for (const effect of document.querySelectorAll('.group-live > :not(.tile-form)')) observer.observe(effect)
  }, {once:true})
}

const accents = {Coral:'#ff7a4d', Sky:'#9cc4ff', Mint:'#7fe0b8', Sun:'#ffd166'}
function connectTune() {
  const section = find('.tune')
  const list = find('.swatches')
  for (const [name, color] of Object.entries(accents)) list.insertAdjacentHTML('beforeend', `<label style="--swatch:${color}"><input type="radio" name="accent" value="${color}"><span>${name}</span></label>`)
  list.querySelector('input').checked = true
  function update() {
    const color = list.querySelector(':checked').value
    section.style.setProperty('--rdev-accent', color)
    highlight(section.querySelector('code'), `form {\n  --rdev-accent: ${color};\n}`, 'css')
  }
  connectCopy(section.querySelector('.copy-example'), section.querySelector('code'))
  list.addEventListener('change', update)
  find('.tune-form').addEventListener('submit', event => event.preventDefault())
  update()
}

export function connectHome() {
  find('[data-total]').textContent = `${effectCount} effects`
  connectHero()
  connectFrameworks()
  connectStudio()
  connectGroups()
  connectTune()
}
