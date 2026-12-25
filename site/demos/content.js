import {glowCard, glowCards} from '../glow-cards.js'
import {collectible, holoStory} from '../holo-card.js'

export const escapeField = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll('{', '&#123;').replaceAll('}', '&#125;')

const luminance = hex => {
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4
  })
  return .2126 * r + .7152 * g + .0722 * b
}
// The text color with more contrast (WCAG) on a background.
export const ink = (background, dark = '#220f1c') => {
  const ground = luminance(background) + .05
  return ground / (luminance(dark) + .05) > 1.05 / ground ? dark : '#ffffff'
}

// Content settings change the preview scene, not the element. Each edit runs on the
// live stage and on the copy that Open in StackBlitz exports.
export const photos = {
  'volcano-morning': 'Mountain landscape',
  'cabin-2x': 'Mountain cabin under the aurora',
  aurora: 'Northern lights',
  balloons: 'Hot air balloons',
  cabin: 'Cabin',
  eruption: 'Volcanic eruption',
  fox: 'Fox',
  'ice-cave': 'Ice cave',
  jellyfish: 'Jellyfish',
  lorikeet: 'Lorikeet',
  'milky-way': 'Milky Way',
  'night-cabin': 'Cabin at night',
  'night-seat': 'Night seat',
  'sun-parrot': 'Sun parrot',
  tiger: 'Tiger',
  volcano: 'Volcano',
  wave: 'Ocean wave',
}
// Short names for the lists; the alt text stays full.
const short = { 'volcano-morning': 'Mountains', 'cabin-2x': 'Aurora cabin', aurora: 'Aurora', balloons: 'Balloons', 'ice-cave': 'Ice cave', 'milky-way': 'Milky Way', 'night-cabin': 'Night cabin', wave: 'Wave', jellyfish: 'Jellyfish', lorikeet: 'Lorikeet' }
const pick = (...names) => Object.fromEntries(names.map((n) => [n, short[n] ?? photos[n]]))
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const list = (text) => text.split(',').map((w) => w.trim()).filter(Boolean)
function photo(img, name) {
  if (!img || !name) return
  img.setAttribute('src', '/photos/' + name + '.webp')
  if (img.getAttribute('alt')) img.setAttribute('alt', photos[name])
}
function text(el, value) {
  if (el && value != null && el.textContent !== value) el.textContent = value
}
// The last word moves to its own italic line, as in the original headlines.
function headline(el, value) {
  if (!el || !value) return
  const at = value.trim().lastIndexOf(' ')
  const html = at < 0 ? `<i>${escape(value.trim())}</i>` : `${escape(value.slice(0, at).trim())}<br><i>${escape(value.slice(at + 1))}</i>`
  if (el.innerHTML.replace('<br />', '<br>') !== html) el.innerHTML = html
}
// The Roam wall: photo and caption.
export const archive = [['fox', 'Fox'], ['wave', 'Wave'], ['ice-cave', 'Ice cave'], ['lorikeet', 'Lorikeet'], ['milky-way', 'Milky Way'], ['volcano', 'Volcano'], ['night-seat', 'Night seat'], ['jellyfish', 'Jellyfish'], ['sun-parrot', 'Sun parrot'], ['eruption', 'Eruption'], ['balloons', 'Balloons'], ['cabin', 'Cabin'], ['night-bunk', 'Night bunk'], ['aurora', 'Aurora'], ['tiger', 'Tiger'], ['night-cabin', 'Night cabin'], ['cabin-2x', 'Cabin in the mountains']]
export const sets = {
  wildlife: ['fox', 'tiger', 'lorikeet', 'jellyfish', 'sun-parrot'],
  landscapes: ['ice-cave', 'milky-way', 'balloons', 'volcano', 'wave'],
  night: ['milky-way', 'aurora', 'night-cabin', 'night-seat', 'cabin'],
}
const setOptions = { wildlife: 'Wildlife', landscapes: 'Landscapes', night: 'Night' }

let roamOriginal
const t = (name, label, value, max = 48) => ({ name, label, type: 'text', content: true, max, default: value, group: 'Content' })
const c = (name, label, value, options) => ({ name, label, type: 'choice', content: true, default: value, options, group: 'Content' })

export const content = {
  peek: {
    controls: [
      c('day', 'Day photo', 'volcano-morning', pick('volcano-morning', 'balloons', 'ice-cave', 'wave')),
      t('day-text', 'Day headline', 'Wake up slow.', 32),
      c('night', 'Night photo', 'cabin-2x', pick('cabin-2x', 'milky-way', 'aurora', 'night-cabin')),
      t('night-text', 'Night headline', 'Stay up late.', 32),
    ],
    edit(v, root) {
      const [day, night] = root.querySelectorAll('rdev-peek > div')
      photo(day?.querySelector('img'), v.get('day'))
      photo(night?.querySelector('img'), v.get('night'))
      headline(day?.querySelector('h2'), v.get('day-text'))
      headline(night?.querySelector('.night'), v.get('night-text'))
    },
    presets: [
      ['Lodge', {}],
      ['Desert', { day: 'balloons', 'day-text': 'Float at dawn.', night: 'milky-way', 'night-text': 'Count the stars.' }],
      ['Glacier', { day: 'ice-cave', 'day-text': 'Walk the ice.', night: 'aurora', 'night-text': 'Watch the sky.' }],
    ],
  },
  roll: {
    controls: [t('text', 'Button text', 'Browse prints', 24), c('photo', 'Preview photo', 'wave', pick('wave', 'ice-cave', 'balloons', 'aurora'))],
    edit(v, root) {
      text(root.querySelector('rdev-roll button'), v.get('text'))
      photo(root.querySelector('.shop > img'), v.get('photo'))
    },
    presets: [
      ['Prints', {}],
      ['Shop', { text: 'Shop the series', photo: 'ice-cave' }],
      ['Gallery', { text: 'View gallery', photo: 'aurora' }],
    ],
  },
  'press-button': {
    controls: [t('text', 'Button text', '15 s', 12), c('photo', 'Preview photo', 'jellyfish', pick('jellyfish', 'wave', 'milky-way', 'lorikeet'))],
    edit(v, root) {
      const button = root.querySelector('rdev-press-button button')
      const label = v.get('text')
      if (button && label && button.lastChild?.textContent.trim() !== label) {
        button.lastChild.textContent = ' ' + label
        button.setAttribute('aria-label', 'Skip ' + label)
      }
      photo(root.querySelector('.player > img'), v.get('photo'))
    },
    presets: [
      ['Player', {}],
      ['Longer', { text: '30 s', photo: 'wave' }],
      ['Night', { text: '10 s', photo: 'milky-way' }],
    ],
  },
  pointer: {
    controls: [t('name', 'Name', 'Mara Vale', 24), t('cursor', 'Cursor label', 'View', 10)],
    edit(v, root) {
      text(root.querySelector('rdev-pointer h2'), v.get('name'))
      const cursor = v.get('cursor')
      if (cursor) root.querySelectorAll('rdev-pointer section > a:not([data-pointer=Play])').forEach((a) => (a.dataset.pointer = cursor))
    },
    presets: [
      ['Director', {}],
      ['Studio', { name: 'Ana Lund', cursor: 'Open' }],
      ['Archive', { name: 'North Reel', cursor: 'Watch' }],
    ],
  },
  glimpse: {
    controls: [
      t('title', 'Title', 'Meridian', 24),
      t('places', 'Places', 'Vatnajökull, Atacama, Cappadocia, Lofoten, Haleakalā, Nazaré, Reykjanes, Lapland', 200),
    ],
    edit(v, root) {
      text(root.querySelector('.mast h2'), v.get('title'))
      const names = list(v.get('places') || '')
      root.querySelectorAll('rdev-glimpse > a').forEach((a, i) => {
        a.hidden = !!names.length && i >= names.length
        if (names[i]) text(a.querySelector('span'), names[i])
      })
    },
    presets: [
      ['Archive', {}],
      ['Short', { title: 'Northbound', places: 'Askja, Valparaíso, Göreme, Tromsø' }],
      ['Coast', { title: 'Shoreline', places: 'Vík, Chiloé, Kaş, Reine, Maui, Peniche' }],
    ],
  },
  trail: {
    controls: [t('title', 'Headline', 'Wild eyes', 24), c('photos', 'Photos', 'wildlife', setOptions)],
    edit(v, root) {
      text(root.querySelector('rdev-trail h2'), v.get('title'))
      const set = sets[v.get('photos')]
      if (set) root.querySelectorAll('rdev-trail > img').forEach((img, i) => photo(img, set[i % set.length]))
    },
    presets: [
      ['Wildlife', {}],
      ['Landscapes', { title: 'Far places', photos: 'landscapes' }],
      ['Night', { title: 'After dark', photos: 'night' }],
    ],
  },
  roam: {
    controls: [t('title', 'Title', 'Field Notes', 24), c('photos', 'Photos', 'all', { all: 'All', ...setOptions })],
    edit(v, root) {
      text(root.querySelector('.mast h2'), v.get('title'))
      const links = [...root.querySelectorAll('rdev-roam > a')]
      // The first call sees the original scene, so All can return to it.
      roamOriginal ??= links.map((a) => [a.getAttribute('href').slice(8, -5), a.lastChild.data])
      const set = sets[v.get('photos')]
      links.forEach((a, i) => {
        const [name, label] = set ? [set[i % set.length], photos[set[i % set.length]]] : roamOriginal[i]
        a.setAttribute('href', '/photos/' + name + '.webp')
        photo(a.querySelector('img'), name)
        if (a.lastChild?.nodeType === 3) a.lastChild.data = label
      })
    },
    presets: [
      ['Archive', {}],
      ['Wildlife', { title: 'Wild things', photos: 'wildlife' }],
      ['Landscapes', { title: 'Open ground', photos: 'landscapes' }],
    ],
  },
}

const labelText = value => t('caption', 'Label', value)
const choices = names => names.map((value, i) => t('option' + i, 'Option ' + (i + 1), value, 24))
const fields = {
  signature:[labelText('Search the library'), t('placeholder', 'Placeholder', 'Effect name')],
  scale:[labelText('Intensity')],
  'file-drop':[labelText('Attach a file')],
  magnet:[labelText('Size'), ...choices(['S','M','L'])],
  receipt:[labelText('Preset name'), t('button', 'Button', 'Save preset'), t('confirmation', 'Receipt message', 'Preset “{name}” saved.', 96)],
}
for (const [id, controls] of Object.entries(fields)) {
  content[id] = {
    controls:controls.map(control => ({...control, literal:true})),
    edit(v, root) {
      text(root.querySelector('legend, label[for], label > span'), v.get('caption'))
      root.querySelectorAll('option, rdev-magnet label span').forEach((el, i) => text(el, v.get('option' + i)))
      if (id === 'signature') root.querySelector('input').placeholder = v.get('placeholder')
      if (id === 'receipt') {
        text(root.querySelector('button[type=submit]'), v.get('button'))
        const receipt = root.querySelector('rdev-receipt')
        if (v.get('confirmation') === controls.at(-1).default) delete receipt.dataset.message
        else receipt.dataset.message = v.get('confirmation')
        if (receipt.textContent) text(receipt, v.get('confirmation').replaceAll('{name}', () => root.querySelector('#preset').value))
      }
    },
  }
}
// The basics and the page parts: [setting, where its text goes in the preview].
const basics = {
  header:[[t('caption','Name','Nordlys'), 'header > a']],
  footer:[[t('caption','Name','Nordlys'), 'strong'], [t('body','Text','Small groups, warm boots and a sky without street lamps.', 140), 'p']],
  empty:[[t('caption','Title','No trips in July'), 'h3'], [t('body','Text','The nights are too short for stars. The season starts again in September.', 140), 'p']],
  button:[[t('caption','Text','Book the trip'), 'button']],
  field:[[t('caption','Name','Email'), 'label'], [t('hint','Hint','Only for this booking.', 96), '[data-hint]'], [t('error','Error','Enter an address like you@example.com.', 96), '[data-error]']],
  choice:[[t('caption','Question','Camera'), 'legend'], [t('option0','Option 1','I bring my own'), 'label:nth-of-type(1) span'], [t('option1','Option 2','Lend me one'), 'label:nth-of-type(2) span']],
  card:[[t('caption','Heading','Northern lights'), 'h3 a'], [t('body','Text','Three nights by the fjord. We drive to wherever the sky is clear.', 140), 'p']],
  label:[[t('caption','Text','Confirmed'), null]],
  alert:[[t('caption','Title','It gets cold out there'), 'strong'], [t('body','Text','Plan for minus fifteen. We lend warm boots in every size.', 140), 'p']],
}
for (const [id, rows] of Object.entries(basics)) {
  content[id] = {
    controls:rows.map(([control]) => ({...control, literal:true})),
    edit(v, root) {
      const host = root.querySelector('rdev-' + id)
      for (const [{name}, selector] of rows) text(selector ? host.querySelector(selector) : host, v.get(name))
    },
  }
}

for (const [id, name] of [['press','wave'], ['bevel','ice-cave']]) {
  content[id] = {
    controls:[c('photo', 'Photo', name, photos)],
    edit(v, root) { photo(root.querySelector('img'), v.get('photo')) },
  }
}

// Use the same authored children for the stage, exported project and examples.
const captions = {
  balloons:'Hot air balloons at sunset', 'milky-way':'Milky Way over rocks', volcano:'Volcano at dawn',
  jellyfish:'Glowing jellyfish', 'sun-parrot':'Sun parakeet', aurora:'Aurora over a forest',
  'ice-cave':'Ice cave lit from inside', tiger:'Tiger up close', fox:'Fox in tall grass',
}
const picture = (name, attrs = '', alt = captions[name] ?? photos[name]) => `<img${attrs} src="/photos/${escapeField(name)}.webp" alt="${escapeField(alt)}">`
const photoChoice = name => c('photo', 'Photo', name, photos)
function scene(id, controls, render) {
  function markup(values) {
    const get = name => values.get(name) ?? controls.find(x => x.name === name).default
    return render(get, values)
  }
  content[id] = {
    controls:controls.map(x => x.type === 'text' ? {...x, literal:true} : x),
    markup,
    edit(values, root) { root.querySelector('rdev-' + id).innerHTML = markup(values) },
  }
}
for (const [id, title] of Object.entries({
  flow:'Calm seas for busy teams', echo:'Reverb.', ripple:'High tide.', assemble:'Everything in its place',
  cipher:'Secret signal', swell:'City after dark', aurora:'', dots:'',
})) {
  scene(id, [t('headline', 'Headline', title)], get => {
    const value = escapeField(get('headline'))
    if (['flow','aurora','dots'].includes(id)) return value && `<h2>${value}</h2>`
    return id === 'swell' ? value.replace(/ (\S+)$/, '&#10;$1') : value
  })
}
// Preserve decorative line breaks and icons when restoring a background.
for (const [id, title] of Object.entries({
  fluid:'SOUND WAVE', beams:'Silence. In stereo.', contour:'Beyond the tree line.', warp:'Perseid night',
})) {
  let original
  content[id] = {
    controls:[{...t('headline','Headline',title), literal:true}],
    markup:values => `<h2>${escapeField(values.get('headline') ?? title)}</h2>`,
    edit(values, root) {
      const heading = root.querySelector('.scene h3')
      original ??= heading.innerHTML
      if (values.get('headline') === title) heading.innerHTML = original
      else text(heading, values.get('headline'))
    },
  }
}
content.hero = {
  controls:[{...t('headline','Headline','Your headline goes here'), literal:true}],
  edit(values, root) { text(root.querySelector('rdev-heroes h2'), values.get('headline')) },
}
scene('expand', [t('headline','Headline','Rise early'), t('caption','Caption','Above the valley')], get => {
  const [first, ...rest] = get('headline').trim().split(/\s+/)
  return `<div><h1><span>${escapeField(first)}</span> <span>${escapeField(rest.join(' '))}</span></h1>
<img src="/photos/balloons.webp" alt="Hot air balloons in flight">
<article><h2>${escapeField(get('caption'))}</h2>Sunrise balloon flights over Cappadocia</article></div>`
})
for (const [id, words] of [['ticker','Wildlife ✳, Forests ✳, Oceans ✳'], ['rotor','engage, tell stories, sell, stay with you']])
  scene(id, [t('words','Words (comma-separated)',words,120)], get =>
    id === 'rotor' ? list(get('words')).map(escapeField).join('&#10;') : list(get('words')).map(word => `<span>${escapeField(word)}</span>`).join('\n'))

const fanAlt = {wave:'Ocean wave in the sun', lorikeet:'Rainbow lorikeet'}
const cards = ['aurora','wave','tiger','lorikeet','jellyfish']
scene('card-fan', cards.map((name,i) => c('photo' + (i+1), 'Card ' + (i+1), name, photos)), get =>
  cards.map((_,i) => {
    const name = get('photo' + (i+1))
    return `<rdev-holo pattern="${i === 0 || i === 3 ? 'rainbow' : 'cosmos'}">${picture(name, '', fanAlt[name])}</rdev-holo>`
  }).join('\n'))
scene('fragment', [photoChoice('cabin')], get => get('photo') === 'cabin'
  ? picture('cabin', ' srcset="/photos/cabin.webp 1x, /photos/cabin-2x.webp 2x"', 'Cabin under the northern lights')
  : picture(get('photo')))
for (const [id, front, back] of [['lenticular','balloons','milky-way'], ['aperture','volcano','jellyfish'], ['peel','sun-parrot','fox']]) {
  scene(id, [
    c('front', 'Front photo', front, photos),
    c('back', 'Back photo', back, id === 'peel' ? {none:'No photo', ...photos} : photos),
  ], get => picture(get('front')) + (get('back') === 'none' ? '' : '\n' + picture(get('back'), ' slot="back"', id === 'peel' ? '' : undefined)))
}
scene('seam', [
  c('first', 'First photo', 'aurora', photos), c('second', 'Second photo', 'ice-cave', photos), c('third', 'Third photo', 'volcano', photos),
], get => ['first','second','third'].map(key => picture(get(key), ' tabindex="0"')).join('\n'))
for (const [id, name] of [['prism','jellyfish'], ['slats','balloons'], ['diorama','eruption'], ['raster','lorikeet']])
  scene(id, [photoChoice(name)], get => picture(get('photo'), ' width="960" height="640"',
    {eruption:'Ash cloud above a volcano', lorikeet:'Rainbow lorikeet'}[get('photo')]))
scene('halftone', [
  c('material', 'Material', 'photo', {photo:'Photo', text:'Text'}), photoChoice('tiger'), t('headline', 'Headline', 'Ink', 16),
], get => get('material') === 'text'
  ? `<strong class="ink-print">${escapeField(get('headline'))}</strong>`
  : picture(get('photo')))
scene('spotlight', [t('headline', 'First line', 'Light'), t('second', 'Second line', 'and shade.')],
  get => escapeField(get('headline')) + '<br>' + escapeField(get('second')))
scene('holo', [photoChoice('fox'), t('headline', 'Headline', 'Forest Guard', 16), t('realm', 'Realm', 'Forest', 20), t('story', 'Description', holoStory, 60)],
  get => collectible(escapeField(get('headline')), picture(get('photo')), escapeField(get('realm')), escapeField(get('story'))))
scene('glow', [
  {name:'each', label:'A color for each card', type:'toggle', content:true, default:false, group:'Content'},
  ...glowCards.flatMap(([, title, body], i) => [t('title' + i, 'Headline ' + (i + 1), title), t('body' + i, 'Text ' + (i + 1), body, 120)]),
], (get, values) => glowCards.map(([icon,,, color], i) =>
  glowCard([icon, escapeField(get('title' + i)), escapeField(get('body' + i)), color], values.has('each'))).join('\n'))

// Preset cards need distinct colors.
const tints = [['#ffb36b', '#e8553d'], ['#7aa7ff', '#3c4fd6'], ['#8fe3c0', '#1f8a68']]
export function addContent(panels) {
  for (const [id, { controls, presets }] of Object.entries(content)) {
    const panel = panels[id]
    const base = panel.presets[0].values
    const defaults = Object.fromEntries(controls.map((x) => [x.name, x.default]))
    panel.controls = [...controls, ...panel.controls]
    if (!presets) continue
    panel.presets = presets.map(([name, values], i) => ({ name, tint: tints[i], values: { ...base, ...defaults, ...values } }))
  }
}

export const filters = [['brightness', 'Brightness', .4, 1.6, 1, '1.35 0.7'], ['contrast', 'Contrast', .4, 1.8, 1, '1.5 0.75'], ['saturate', 'Saturation', 0, 2, 1, '1.8 0.2']]
