import {fitFan} from '../fit-fan.js'
import {mountTemplate, heroFiles} from './templates.js'
import {isSection, mountSection, sectionFiles} from './sections.js'
import {customize} from '../customize.js'
import {panels} from './panels.js'
import {content as sceneContent, ink} from './content.js'
import {editStage} from '../stackblitz.js'
import { colors, deck } from '../catalog.js'
import gl from '../../effects/gl.js?raw'
import surface from '../../effects/surface.js?raw'
import { mountScene, tossItems } from './scenes.js'
import { example } from '../example.js'
import layout from '../../effects/layout.js?raw'
import gesture from '../../effects/gesture.js?raw'
import sharedInterface from '../../effects/interface.js?raw'
import motion from '../../effects/motion.js?raw'
import letters from '../../effects/letters.js?raw'
import button from '../../effects/button.js?raw'
import parts from '../../effects/parts.js?raw'
import partsCss from '../../effects/parts.css?raw'
import basicsCss from '../../effects/basics.css?raw'
import errorCss from '../../effects/error.css?raw'
import toneCss from '../../effects/tone.css?raw'
import dates from '../../effects/calendar/dates.js?raw'
import rect from '../../effects/photo-rect.js?raw'
const sources = import.meta.glob(
  '../../effects/{flow,autoplay,card-fan,fragment,echo,ripple,diorama,raster,glow,holo,lenticular,aperture,peel,seam,spotlight,prism,slats,halftone,signature,scale,receipt,preset,file-drop,magnet,press,bevel,header,footer,grid,carousel,table,board,chart,breadcrumbs,pagination,skeleton,empty,button,field,choice,card,label,alert,avatar,combobox,calendar,command,passcode,stepper,tags,tabs,menu,drawer,dialog,tooltip,toast,range,color,switch,progress,transition,roll,shine,press-button,burst,hold,submit,segment,morph,trace,pointer,tug,glimpse,trail,peek,wake,toss,roam,sideways,sidebar,bento,chapters,expand,curtain,squish,canopy,spill,reveal,pile,split,fold,drift,fluid,beams,badge,arc,rotor,bubble,contour,warp,swell,ticker,dock,orbit,dots,aurora,assemble,cipher,counter,stack}/*.{js,css}',
  {
    query: '?raw',
    import: 'default',
    eager: true,
  },
)
const details = {
  club: ['A music club on one page, in the Flap look: tonight\'s act on a wall of plates, the programme, tickets, house rules with short answers and a goodbye that turns under your hand.', 'Pick another night, then scroll to the end and move over the plates.'],
  company: ['The site of a small travel company: a home page, three trips with booking, and a contact page. The room and the price follow the visitor from page to page.', 'Pick a page above or click the links inside the preview.'],
  shop: ['A shop that shows its things in use instead of on a white wall. Filters, a page for each thing and a bag that remembers what is in it.', 'Click a thing in the preview, choose a kind and put it in the bag.'],
  app: ['The panel of a small office: what needs doing tonight, a table of bookings, and settings. Every decision can be undone.', 'Solve a problem, then press Undo. Bookings open when you click a guest.'],
  heroes: ['Six openings, each built on one idea: a peak in front of the headline, a wall as the page, a photo that grows as you scroll, a choice of nights, a board of plates that turns to the next act, and a fan of cards.', 'Pick a layout above, then scroll or click inside the preview.'],
  features: ['Four ways to say what people get: a mosaic of cards, a story told hour by hour, a plain list with large words, and a programme that turns to the next week.', 'Pick a layout above. Night by the hour moves as you scroll the preview.'],
  pricing: ['Three price lists: joined columns with a switch, a calculator that adds up the trip, and a table that turns into cards on phones.', 'Pick a layout above, then change the room, the nights or the extras.'],
  testimonials: ['Three ways to let guests speak: one large voice at a time, postcards you can swipe, and a full guest book.', 'Pick a layout above, then choose a guest or swipe the postcards.'],
  galleries: ['Three galleries: rows that keep the shape of every photo, a sideways walk, and a pile of prints.', 'Pick a layout above, then scroll, or click the pile.'],
  faq: ['Four ways to answer: questions beside a heading, questions sorted by topic, short answers that are always open, and a yes or no on plates.', 'Pick a layout above, then open a question.'],
  contact: ['Two ways to be reached: a form next to a photo, and one very large address.', 'Pick a layout above. Try to send the form empty to see its messages.'],
  'call-to-action': ['Four endings for a page: one loud sentence, an invitation under moving northern lights, and a sign-up in one line, and a goodbye on plates.', 'Pick a layout above, then move the pointer over the lights.'],
  'flow': ["A ribbon of fine, glowing threads turns slowly behind your content.", "Move the sliders to shape the ribbon.", "flow-stage"],
  'autoplay': ["A drawn pointer moves your sliders to show what they do, and steps aside when someone takes over.", "Watch the pointer, then move a slider yourself.", "autoplay-stage"],
  'card-fan': ["Cards open like a hand. One light runs across all of them, and each foil catches it at its own angle.", "Move the pointer across the cards. On a phone, scroll the page.", "fan-stage card-fan-stage"],
  'hero': ["The opening section of our home page as a template. Five cards open like a hand, and one light runs across all of them. It is built from Card Fan and Hologram.", "Move the pointer across the cards. On a phone, scroll the page.", "fan-stage"],
  'fragment': ["Nine pieces of a photo join into one picture under the pointer.", "Hover over or touch the photo to join it", "fragment-stage"],
  'preset': ["A name, an intensity and a thumbnail in one form. Presets are saved locally in this browser.", "Move between the fields with Tab and save the preset.", "select-stage preset-stage"],
  'echo': ["Two colored reflections slide out from under the letters at the pointer.", "Move the pointer or a finger over the letters", "echo-stage"],
  'ripple': ["While the pointer is over the text, rings travel through the letters as if across water.", "Move the pointer or a finger over the letters", "ripple-stage"],
  'diorama': ["Move light across the photo. Bright and dark areas shift against each other as in a carved relief.", "Move over the photo with a finger, the pointer or the arrow keys", "diorama-stage"],
  'raster': ["The photo breaks into pixels under the pointer. A short trail follows your hand and slowly comes back into focus.", "Move over the photo with a finger, the pointer or the arrow keys", "raster-stage"],

  glow: ['A light follows the pointer along the edges of your cards and crosses from one to the next.', 'Move the pointer between the cards, or drag a finger over them.', 'glow-stage'],
  holo: ['The card tilts after the pointer while colors and glare slide across the foil. The steeper the angle, the more light the print catches.', 'Move the pointer or a finger over the card. On a keyboard, use the arrow keys.', 'holo-stage'],
  lenticular: ['Two photos interlace under the lenses. Moving the pointer along the chosen axis changes the angle you view the print from.', 'Move the pointer or a finger along the chosen axis. On a keyboard, use the arrow keys.', 'lenticular-stage'],
  aperture: ['Six graphite blades close for a moment. When they part again, a second photo appears in the opening.', 'Hover over the photo. A click, a touch or Enter switches the view.', 'aperture-stage'],
  peel: ['The corner of the photo folds like paper. The further you take it into the card, the more of the second photo you reveal.', 'Move the pointer from a corner past the middle of the card. On a phone, tap to reveal the photo and tap again to close it.', 'peel-stage'],
  seam: ['A thread joins the edges of two photos where the pointer crosses. A slow move leaves a loose arc, a fast one tightens the stitch and sends a wave into the next photo.', 'Cross the gap between the photos, or tap two photos in turn.', 'seam-stage'],
  spotlight: ['Move the light across the text. Letters change color where the beam falls.', 'Move the pointer or a finger over the text', 'spotlight-stage'],
  prism: ['Seven glass facets shift the lines of the photo and split the light behind the pointer.', 'Move over the photo with a finger, the pointer or the arrow keys', 'prism-stage'],
  slats: ['Strips of the photo line up into a full picture, starting from the edge the pointer crosses.', 'Enter from any side, or touch the photo near an edge', 'slats-stage'],
  halftone: ['The image turns into dot print. Ink forms larger dots in the shadows, and paper shows through in the highlights.', 'Hover, hold a finger on it or focus it with Tab.', 'material-stage'],
  'file-drop': ['The edge of the field lights up under a dragged file. Once dropped, its name appears next to the file button.', 'Drag a file onto the field, or press Enter to choose one'],
  'receipt': ['After a successful save, a check mark draws itself beside the message.', 'Name the preset and save it in this tab'],
  'scale': ['Highlighted tick marks reach up to the handle. As you drag it or use the arrow keys, the highlight follows.', 'Drag the handle or change the value with the arrow keys'],
  'signature': ['The line unrolls from where you click. When you enter with Tab, it starts in the middle of the field.', 'Click near the edge of the field, or move to it with Tab'],
  'magnet': ['The highlight follows your choice and adapts to the width of the next option.', 'Choose a size or change it with the arrow keys'],
  'bevel': ['A narrow strip of the photo refracts along the cut edge. The reflection turns the corner with the pointer.', 'Guide the pointer or a finger along the edge and around a corner.'],
  'press': ['The surface of the photo gives way where you hold it. Let go and the image springs back.', 'Hold the photo with a finger or the mouse. On a keyboard, hold Space.'],
}

export function initVariantDemo({ slug: name, title, category, blurb, stage }) {
  if (isSection(name)) {
    document.title = title + ' · rdev/studio'
    document.querySelector('h1').textContent = title
    document.querySelector('.intro p').textContent = details[name][0]
    document.querySelector('.hint span').textContent = details[name][1]
    const section = mountSection(name, title)
    const update = customize(name, new Map(), section.apply)
    section.bar.addEventListener('change', event => {
      update({layout:event.detail.value})
      const url = new URL(location.href)
      url.searchParams.set('layout', event.detail.value)
      history.replaceState(history.state, '', url)
    })
    return sectionFiles(name)
  }
  const complete = name === 'hero' || name === 'preset'
  const el = complete ? mountTemplate(name) : document.createElement('rdev-' + name)
  // The scene has its own look.
  if (['flow', 'ticker'].includes(name)) el.className = 'own'
  document.title = title + ' · rdev/studio'
  document.querySelector('h1').textContent = title
  document.querySelector('.intro p').textContent = details[name]?.[0] ?? blurb + '.'
  document.querySelector('.hint span').textContent =
    category === 'backgrounds'
      ? 'Move the pointer or tap the background'
      : name === 'stack'
        ? 'Swipe, click or use the arrow keys'
        : name === 'cipher'
          ? 'Move over the letters or tap to decode again'
          : 'Press Replay to see the motion again'

  if (!details[name]) {
    document.querySelector('.stage').classList.add('flow-stage')
    document.querySelector('.stage').style.background = stage
  } else {
    document.querySelector('.hint span').textContent = details[name][1]
    document.querySelector('.stage').classList.add(...(details[name][2] ?? (category === 'forms' ? 'select-stage' : 'material-stage')).split(' '))
  }
  const secondary = complete ? null : mountScene(name, el)
  const art = document.querySelector('#art')
  if (art) {
    if (['echo','ripple'].includes(name)) el.className = name + '-sample'
    else if (name === 'stack') el.innerHTML = deck
    else if (name === 'spotlight') {
      el.className = 'spotlight-sample'
      el.tabIndex = 0
    } else if (name === 'counter') el.textContent = '$24,860'
    art.replaceWith(el)
  }
  const values = new Map()
  const targets = [el, ...el.closest('.study')?.querySelectorAll('nav rdev-tug') ?? []]
  if (secondary) targets.push(secondary)
  let fit
  function apply(current) {
    if (name === 'contour') el.style.color = ink(current.get('--ground'), '#183d31')
    if (name === 'color' || name === 'range') {
      const field = current.get(`--${name}-field`)
      el.style.setProperty('--field-ink', field ? ink(field, '#20251f') : '')
    }
    // The card around the element wears the same look.
    const card = el.closest('.part-card')
    if (card) for (const {name:key} of panels[name].controls) if (key.startsWith('--rdev-')) card.style.setProperty(key, current.get(key) ?? '')
    wear(current.get('look'))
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
        if (!first && !complete && category !== 'forms' && category !== 'backgrounds') el.replaceWith(el)
      }
    }
    for (const target of new Set(targets)) {
      for (const {name:key, content} of panels[name].controls) {
        if (key === 'ink') target.style.color = current.get(key)
        if (key === 'look' || content && !key.startsWith('--')) continue
        const value = current.get(key)
        if (key === '--bevel-color' && value === '#ffffff') target.style.removeProperty(key)
        else if (key.startsWith('--') || (name === 'seam' && key === 'gap')) target.style.setProperty(key, value ?? '')
        else if (value == null) target.removeAttribute(key)
        else {
          const attr = String(target === secondary && key === 'speed' ? -value : value)
          if (target.getAttribute(key) === attr) continue
          target.setAttribute(key, attr)
          if ((category === 'buttons' || name === 'tabs') && target.matches(':defined')) target.replaceWith(target)
        }
      }
    }
    if (name === 'hero' || name === 'card-fan') {
      fit ??= fitFan(document.querySelector('.stage'), el)
      fit(current)
    }
    if (name === 'fragment') el.setAttribute('aria-label', current.get('photo') === 'cabin'
      ? 'Join the photo of a cabin under the northern lights' : 'Join the photo of ' + el.querySelector('img').alt)
  }
  // Another look covers the whole scene, so everything around the element gets the ground of the look.
  function wear(look) {
    const stage = document.querySelector('.stage')
    if (look) { import('../../elements/flap.js'); stage.setAttribute('look', look) }
    else stage.removeAttribute('look')
    for (let node = el.parentElement; node && stage.contains(node); node = node.parentElement) node.toggleAttribute('data-ground', !!look)
  }
  // Toss rebuilds its scene from the words, headline and shape, and picks a readable ink per pill color.
  let edited
  let built = name === 'toss' ? tossItems() : ''
  function toss(current) {
    for (const n of [1, 2, 3, 4]) {
      const hex = current.get('--pill-' + n)
      el.style.setProperty('--pill-' + n + '-ink', hex ? ink(hex) : '')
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
  if (name === 'hero') return heroFiles(values)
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
  for (const ext of ['js', 'css']) {
    const file = name + '.' + ext
    const source = sources['../../effects/' + name + '/' + file]
    if (source) files[file] = source
  }
  if (files[name + '.js']?.includes('../photo-rect.js')) files['photo-rect.js'] = rect
  if (details[name] || name === 'board') return files
  if (['basics', 'page'].includes(category)) {
    if (['label', 'alert'].includes(name)) files['tone.css'] = toneCss
    if (['field', 'choice'].includes(name)) Object.assign(files, {'field.js':sources['../../effects/field/field.js'], 'error.css':errorCss})
    return Object.assign(files, {'basics.css':basicsCss})
  }
  if (files[name + '.js']?.includes('../parts.js')) Object.assign(files, {'parts.js':parts, 'parts.css':partsCss, 'interface.js':sharedInterface})
  if (name === 'calendar') files['dates.js'] = dates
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
