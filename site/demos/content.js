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
const sets = {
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
    controls: [t('text', 'Button text', 'Browse prints', 24), c('photo', 'Photo', 'wave', pick('wave', 'ice-cave', 'balloons', 'aurora'))],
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
    controls: [t('text', 'Button text', '15 s', 12), c('photo', 'Photo', 'jellyfish', pick('jellyfish', 'wave', 'milky-way', 'lorikeet'))],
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

// Code for the example, shown once a content setting differs from its default.
const img = (name, alt = '') => `<img src="/photos/${name}.webp" alt="${alt && photos[name]}">`
const glimpseOrder = ['ice-cave', 'milky-way', 'balloons', 'aurora', 'volcano', 'wave', 'eruption', 'cabin']
const code = {
  peek: (v) => [`<div>${img(v.get('day'), 1)}<h2>${escape(v.get('day-text'))}</h2></div>`, `<div>${img(v.get('night'), 1)}<h2>${escape(v.get('night-text'))}</h2></div>`],
  roll: (v) => [`<button type="button">${escape(v.get('text'))}</button>`],
  'press-button': (v) => [`<button type="button">Skip ${escape(v.get('text'))}</button>`],
  pointer: (v) => [`<h2>${escape(v.get('name'))}</h2><a href="/film" data-pointer="${escape(v.get('cursor'))}">Trailer</a>`],
  glimpse: (v) => list(v.get('places')).slice(0, 8).map((p, i) => `<a href="#${i + 1}">${escape(p)}${img(glimpseOrder[i])}</a>`),
  trail: (v) => [...(sets[v.get('photos')] || sets.wildlife).map((n) => img(n)), `<h2>${escape(v.get('title'))}</h2>`],
  roam: (v) => (sets[v.get('photos')] || [...glimpseOrder]).map((n) => `<a href="/photos/${n}.webp">${img(n, 1)}</a>`),
}
export function contentCode(key, values) {
  const controls = content[key]?.controls
  if (!controls?.some((c) => values.has(c.name) && values.get(c.name) !== String(c.default))) return null
  return code[key](new Map(controls.map((c) => [c.name, values.get(c.name) ?? String(c.default)])))
}

// Preset cards need distinct colors.
const tints = [['#ffb36b', '#e8553d'], ['#7aa7ff', '#3c4fd6'], ['#8fe3c0', '#1f8a68']]
export function addContent(panels) {
  for (const [id, { controls, presets }] of Object.entries(content)) {
    const panel = panels[id]
    const base = panel.presets[0].values
    const defaults = Object.fromEntries(controls.map((x) => [x.name, x.default]))
    panel.controls = [...controls, ...panel.controls]
    panel.presets = presets.map(([name, values], i) => ({ name, tint: tints[i], values: { ...base, ...defaults, ...values } }))
  }
}
