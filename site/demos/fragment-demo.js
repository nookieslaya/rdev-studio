import {colorControl} from './color-control.js'
import {installCommand} from '../command.js'
import js from '../../effects/fragment/fragment.js?raw'
import css from '../../effects/fragment/fragment.css?raw'

const $=s=>document.querySelector(s)
export function initFragment() {
const card=$('#art')
function updateCard() {
  for (const key of ['gap','rotation','speed']) card.setAttribute(key, values[key])
  card.toggleAttribute('no-glow', !values.glow)
  card.toggleAttribute('no-lightning', !values.lightning)
  card.toggleAttribute('paused', !values.animate)
}
const defaults={gap:24,rotation:12,speed:650,glow:true,lightning:true,animate:true}
const values={...defaults}
const sliders=[['gap','Gap',0,44,1,' px'],['rotation','Rotation',0,32,1,'°'],['speed','Joining time',100,1500,50,' ms']]
for(const [key,name,min,max,step,unit] of sliders){
  const label=document.createElement('label')
  label.className='range'
  label.innerHTML='<span>'+name+'<output></output></span><input type="range" aria-label="'+name+'" min="'+min+'" max="'+max+'" step="'+step+'">'
  const input=label.querySelector('input')
  function refresh(){
    input.value=values[key]
    label.querySelector('output').value=input.value+unit
    input.style.setProperty('--fill',(input.value-min)/(max-min)*100+'%')
  }
  input.oninput=()=>{values[key]=Number(input.value);refresh();updateCard()}
  label.addEventListener('refresh',refresh)
  refresh()
  $('#ranges').append(label)
}
for(const key of ['glow','lightning']){
  $('#'+key).onchange=e=>{values[key]=e.target.checked;updateCard()}
}
const pause=document.createElement('button')
pause.className='pause'
$('.hint').append(pause)
function playback(){
  pause.textContent=values.animate?'Ⅱ':'▷'
  pause.title=pause.ariaLabel=values.animate?'Pause animation':'Resume animation'
}
pause.onclick=()=>{values.animate=!values.animate;playback();updateCard()}
$('#reset').onclick=()=>{
  Object.assign(values,defaults)
  document.querySelectorAll('.range').forEach(label=>label.dispatchEvent(new Event('refresh')))
  $('#glow').checked=$('#lightning').checked=true
  playback();updateCard()
}
playback();updateCard()
const color = colorControl(card, 'Glow and lightning', '#75e0a2')
const files={'fragment.js':js,'fragment.css':css,get Usage() { return `<!-- In your app folder:
${installCommand}
-->

<script type="module">
  import '@rdev-studio/styles/fragment'
</script>

<rdev-fragment gap="24" rotation="12"${color.css ? ` style="${color.css.slice(2)}"` : ''}>
  <img src="./photo.webp" alt="Cabin under the northern lights">
</rdev-fragment>` },
get React() { return `import { FragmentCard } from '@rdev-studio/styles/react'

export default function Card() {
  return (
    <FragmentCard gap={24} rotation={12}${color.react}>
      <img src="/cabin.jpg" alt="Cabin under the northern lights" />
    </FragmentCard>
  )
}` }}

return files
}
