import {customize} from '../customize.js'
import {panels} from './panels.js'
import {content as sceneContent} from './content.js'
import {editStage} from '../stackblitz.js'
import { colors, deck } from '../catalog.js'
import gl from '../../effects/gl.js?raw'
import surface from '../../effects/surface.js?raw'
import { mountScene, tossItems } from './scenes.js'
import { content, example } from '../example.js'
import layout from '../../effects/layout.js?raw'
import gesture from '../../effects/gesture.js?raw'
import sharedInterface from '../../effects/interface.js?raw'
import motion from '../../effects/motion.js?raw'
import letters from '../../effects/letters.js?raw'
import button from '../../effects/button.js?raw'
const sources = import.meta.glob(
  '../../effects/{tabs,menu,drawer,dialog,tooltip,toast,range,color,switch,progress,transition,roll,shine,press-button,burst,hold,submit,segment,morph,trace,pointer,tug,glimpse,trail,peek,wake,toss,roam,sideways,sidebar,bento,chapters,expand,curtain,squish,canopy,spill,reveal,pile,split,fold,drift,fluid,beams,badge,arc,rotor,bubble,contour,warp,swell,ticker,dock,orbit,dots,aurora,assemble,cipher,counter,stack}/*.{js,css}',
  {
    query: '?raw',
    import: 'default',
    eager: true,
  },
)
export const variantNames = Object.keys(panels)

export function initVariantDemo({ slug: name, title, category, blurb, stage }) {
  const el = document.createElement('rdev-' + name)
  document.title = title + ' · rdev/studio'
  document.querySelector('.crumb strong').textContent = document.querySelector('h1').textContent = title
  document.querySelector('.component-tag').textContent = '<rdev-' + name + '>'
  document.querySelector('.intro p').textContent = blurb + '.'
  document.querySelector('.hint span').textContent =
    category === 'backgrounds'
      ? 'Move the pointer or tap the background'
      : name === 'stack'
        ? 'Swipe, click or use the arrow keys'
        : name === 'cipher'
          ? 'Move over the letters or tap to decode again'
          : 'Press Replay to see the motion again'

  document.querySelector('.stage').classList.add('flow-stage')
  document.querySelector('.stage').style.background = stage
  const secondary = mountScene(name, el)
  const art = document.querySelector('#art')
  if (art) {
    if (name === 'stack') el.innerHTML = deck
    else if (category === 'text') el.textContent = content[name][0]
    art.replaceWith(el)
  }
  const values = new Map()
  const targets = [el, ...el.closest('.study')?.querySelectorAll('nav rdev-tug') ?? []]
  if (secondary) targets.push(secondary)
  function apply(current, title) {
    if (name === 'contour') el.dataset.theme = title
    if (name === 'dock') {
      const on = current.has('colorful')
      el.toggleAttribute('data-colorful', on)
      Array.from(el.children).forEach((icon, i) => icon.style.setProperty('--dock-item', on ? colors[i] : ''))
    }
    if (name === 'toss') toss(current)
    const edits = sceneContent[name]
    if (edits) {
      const key = JSON.stringify(edits.controls.map((x) => current.get(x.name)))
      if (key !== edited) {
        const first = edited === undefined
        edited = key
        edits.edit(current, document.querySelector('.stage'))
        editStage((root) => edits.edit(current, root))
        // Elements read their content when they connect.
        if (!first) el.replaceWith(el)
      }
    }
    for (const target of new Set(targets)) {
      for (const {name:key, content} of panels[name].controls) {
        if (content && !key.startsWith('--')) continue
        const value = current.get(key)
        if (key.startsWith('--')) target.style.setProperty(key, value ?? '')
        else if (value == null) target.removeAttribute(key)
        else {
          const attr = String(target === secondary && key === 'speed' ? -value : value)
          if (target.getAttribute(key) === attr) continue
          target.setAttribute(key, attr)
          if ((category === 'buttons' || name === 'tabs') && target.matches(':defined')) target.replaceWith(target)
        }
      }
    }
  }
  // Toss rebuilds its scene from the words, headline and shape, and picks a readable ink per pill color.
  let edited
  let built = name === 'toss' ? tossItems() : ''
  function toss(current) {
    for (const n of [1, 2, 3, 4]) {
      const hex = current.get('--pill-' + n)
      const [r, g, b] = hex ? [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) : []
      el.style.setProperty('--pill-' + n + '-ink', hex ? (r * 0.299 + g * 0.587 + b * 0.114 > 150 ? '#220f1c' : '#ffffff') : '')
    }
    const next = tossItems(current.get('words') || undefined, current.get('shape') || undefined, current.get('headline') || undefined)
    if (next === built) return
    built = el.innerHTML = next
    el.replaceWith(el)
  }
  const update = customize(name, values, apply, () => {
    if (name === 'reveal') el.parentElement.scrollTop = el.offsetHeight
    el.play?.()
  })
  if (name === 'bento' || name === 'sidebar') el.addEventListener('change', event => {
    if (event.target !== el || !event.detail) return
    update(name === 'bento' ? {open:event.detail.index} : {rail:event.detail.rail})
  })
  const code = (language) =>
    example(name, language, values)
      .map(([line]) => line)
      .join('\n')
  const files = {
    get Usage() {
      return code('HTML')
    },
    get React() {
      return code('React')
    },
  }
  for (const ext of ['js', 'css'])
    files[name + '.' + ext] = sources['../../effects/' + name + '/' + name + '.' + ext]
  if (['tabs','menu','drawer','dialog','tooltip','toast','range','color','switch','progress','transition'].includes(name)) files['interface.js'] = sharedInterface
  if (category === 'buttons') files['button.js'] = button
  if (name === 'squish') files['simulation.js'] = sources['../../effects/squish/simulation.js']
  if (files[name + '.js']?.includes('../layout.js')) files['layout.js'] = layout
  if (files[name + '.js']?.includes('../gesture.js')) files['gesture.js'] = gesture
  if ((category === 'buttons' || files['gesture.js']) ? files[name + '.js'].includes('../motion.js') : !['canopy','drift','spill'].includes(name)) files['motion.js'] = motion
  if (['fluid', 'beams'].includes(name)) files['gl.js'] = gl
  if (['fluid', 'beams', 'contour', 'warp', 'orbit'].includes(name)) files['surface.js'] = surface
  if (category === 'text' && name !== 'ticker') files['letters.js'] = letters
  return files
}
