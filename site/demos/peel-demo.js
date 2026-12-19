import {installCommand} from '../command.js'
import css from '../../effects/peel/peel.css?raw'
import js from '../../effects/peel/peel.js?raw'

export function initPeel() {
  const find = selector => document.querySelector(selector)
  document.title = 'Peel · rdev/studio'
  find('h1').textContent = find('.crumb strong').textContent = 'Peel'
  find('.intro p').textContent = 'The corner of the photo folds like paper. The further you take it into the card, the more of the second photo you reveal.'
  find('.component-tag').textContent = '<rdev-peel>'
  find('.hint span').textContent = 'Move the pointer from a corner past the middle of the card. On a phone, tap to reveal the photo and tap again to close it.'
  find('.stage').classList.add('peel-stage')
  const card = document.createElement('rdev-peel')
  const images = `<img src="${location.origin}/photos/sun-parrot.webp" alt="Sun parakeet" />
  <img slot="back" src="${location.origin}/photos/fox.webp" alt="" />`
  card.innerHTML = images
  find('#art').replaceWith(card)
  const reset = find('#reset')
  find('.settings').innerHTML = '<label class="range"><span>Peel time <output></output></span><input type="range" min="100" max="800" value="350"></label><label class="light-color">Paper<input name="paper" type="color" value="#fffaf0"></label>'
  find('.settings').append(reset)
  const slider = find('.settings input')
  const paper = find('.settings input[name=paper]')
  function update() {
    card.style.setProperty('--peel-paper', paper.value)
    card.style.setProperty('--rdev-duration', slider.value + 'ms')
    slider.style.setProperty('--fill', (slider.value - 100) / 700 * 100 + '%')
    find('.settings output').value = slider.value + ' ms'
  }
  slider.addEventListener('input', update)
  paper.addEventListener('input', update)
  reset.onclick = () => { slider.value = slider.defaultValue; paper.value = paper.defaultValue; update() }
  update()
  return {
    'peel.css':css, 'peel.js':js,
    get Usage() { return `<!-- ${installCommand} -->\n<script type="module">import '@rdev-studio/styles/peel'</script>\n<rdev-peel style="width: min(100%, 28rem); --rdev-duration: ${slider.value}ms; --peel-paper: ${paper.value}">\n  ${images}\n</rdev-peel>` },
    get React() { return `import { Peel } from '@rdev-studio/styles/react'\n\nexport default function Card() {\n  return (<Peel style={{width:'min(100%, 28rem)', '--rdev-duration':'${slider.value}ms', '--peel-paper':'${paper.value}'}}>\n  ${images}\n  </Peel>)\n}` }
  }
}
