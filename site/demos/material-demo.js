import {colorControl} from './color-control.js'
import {installCommand} from '../command.js'
import bevelCSS from '../../effects/bevel/bevel.css?raw'
import bevelJS from '../../effects/bevel/bevel.js?raw'
import pressCSS from '../../effects/press/press.css?raw'
import pressJS from '../../effects/press/press.js?raw'
import halftoneCSS from '../../effects/halftone/halftone.css?raw'

const materials = {
  bevel: {
    id:'bevel', component:'Bevel', title:'Bevel', photo:'ice-cave', alt:'Ice cave lit from inside',
    description:'A narrow strip of the photo refracts along the cut edge. The reflection turns the corner with the pointer.',
    hint:'Guide the pointer or a finger along the edge and around a corner.',
    setting:'Bevel width', token:'--bevel-width', min:3, max:22, initial:10, css:bevelCSS, js:bevelJS
  },
  press: {
    id:'press', component:'Press', title:'Press', photo:'wave', alt:'Ocean wave in the sun',
    description:'The surface of the photo gives way where you hold it. Let go and the image springs back.',
    hint:'Hold the photo with a finger or the mouse. On a keyboard, hold Space.',
    setting:'Press radius', token:'--press-radius', min:32, max:155, initial:88, css:pressCSS, js:pressJS
  },
  halftone: {
    id:'halftone', component:'Halftone', title:'Halftone', photo:'tiger', alt:'Tiger up close',
    description:'The image turns into dot print. Ink forms larger dots in the shadows, and paper shows through in the highlights.',
    hint:'Hover, hold a finger on it or focus it with Tab.',
    setting:'Dot pitch', token:'--halftone-pitch', min:3, max:16, initial:8, css:halftoneCSS
  }
}

export function initMaterialDemo(key) {
  const m = materials[key]
  const find = selector => document.querySelector(selector)
  document.title = m.title + ' · rdev/studio'
  find('h1').textContent = find('.crumb strong').textContent = m.title
  find('.intro p').textContent = m.description
  find('.hint span').textContent = m.hint
  find('.component-tag').textContent = `<rdev-${m.id}>`
  find('.stage').classList.add('material-stage')
  const card = document.createElement('rdev-' + m.id)
  find('#art').replaceWith(card)
  const reset = find('#reset')
  const settings = find('.settings')
  const choice = key === 'halftone' ? '<label class="light-color">Material<select><option>Photo</option><option>Text</option></select></label>' : ''
  settings.innerHTML = `${choice}<label class="range"><span>${m.setting} <output></output></span><input type="range" min="${m.min}" max="${m.max}" value="${m.initial}"></label>`
  settings.append(reset)
  const slider = settings.querySelector('input')
  const color = key === 'bevel' ? colorControl(card, 'Edge light', '#ffffff') : {css:'', react:''}
  const select = settings.querySelector('select')
  const photo = `<img src="${location.origin}/photos/${m.photo}.webp" alt="${m.alt}" />`
  const text = '<strong style="display:block;padding:.6em;background:#f2e9d5;color:#242124;font:900 clamp(3rem,10vw,6rem)/1 system-ui">Ink</strong>'
  const content = () => select?.selectedIndex === 1 ? text : photo
  const show = () => { card.innerHTML = content() }
  function update() {
    card.style.setProperty(m.token, slider.value + 'px')
    slider.style.setProperty('--fill', (slider.value-m.min)/(m.max-m.min)*100+'%')
    settings.querySelector('output').value = slider.value + ' px'
  }
  slider.addEventListener('input', update)
  select?.addEventListener('change', show)
  reset.onclick = () => {
    slider.value = slider.defaultValue
    if (select) select.selectedIndex = 0
    show()
    update()
  }
  show()
  update()
  return {
    [m.id+'.css']:m.css, ...(m.js ? {[m.id+'.js']:m.js} : {}),
    get Usage() { return `<!-- ${installCommand} -->\n<script type="module">import '@rdev-studio/styles/${m.id}'</script>\n<rdev-${m.id} style="width:min(100%,28rem); ${m.token}:${slider.value}px${color.css}">\n  ${content()}\n</rdev-${m.id}>` },
    get React() {
      const child = select?.selectedIndex === 1 ? '<strong style={{display:"block",padding:".6em",background:"#f2e9d5",color:"#242124",font:"900 5rem/1 system-ui"}}>Ink</strong>' : photo
      return `import { ${m.component} } from '@rdev-studio/styles/react'\n\nexport default function Card() {\n  return (\n    <${m.component}${color.react} style={{width:'min(100%,28rem)', '${m.token}':'${slider.value}px'}}>\n      ${child}\n    </${m.component}>\n  )\n}`
    }
  }
}
