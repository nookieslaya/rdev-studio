import {archive, content, escapeField, filters, ink, photos, sets} from './demos/content.js'
import {icons} from './catalog.js'
import {glowCards} from './glow-cards.js'
import {icon} from './icons.js'
import {fieldParts} from './demos/fields.js'
import {panels} from './demos/panels.js'

// One short example per effect. The code card and Open in StackBlitz both use it, in all four formats.
// It has no CSS of its own: the finished look comes from the library (effects/<name>/look.css).
// Each entry gets the panel values (`get`, and `changed` for those that differ from the first preset) and returns:
//   children lines inside the element, written as HTML; comments become JSX comments
//   before, after   lines above and below the element. `@click="name"` runs a function from `script`;
//            the tag needs an id, or has to be the only one of its kind. It works in `wrap` too
//   host     attributes of the element that it needs besides its settings
//   style    lines for its style attribute, such as 'height: 420px'
//   uses     other elements inside the example, such as ['holo']
//   wrap     opening tag of a box around everything. `box` holds lines for its style attribute,
//            and `shared` moves the colors there, for all elements of the example
//   on       events of the element and the function from `script` that each one runs
//   script   function lines. `element` is the custom element itself
const word = value => escapeField(value.trim())
const list = value => value.split(',').filter(text => text.trim())
const image = (name, alt = photos[name], attributes = '') => `<img src="/photos/${name}.webp" alt="${alt}"${attributes}>`
// "Wake up slow." breaks before its last word, as in the preview.
const twoLines = value => word(value).replace(/ (?=\S+$)/, '<br>')
const places = [['ice-cave', 'Iceland'], ['milky-way', 'Chile'], ['balloons', 'Türkiye'], ['aurora', 'Norway'], ['volcano', 'USA'], ['wave', 'Portugal'], ['eruption', 'Iceland'], ['cabin', 'Finland']]
// The photos of the preview, one per line.
const scene = (key, get) => (content[key].markup?.({get}) ?? image(get('photo'))).split('\n').map(line => line.replace(/^ {2}/, ''))
// Another background of the preview becomes a box around the photo.
const ground = changed => changed('ground') ? {wrap:'<div>', box:['padding: 48px', `background: ${changed('ground')}`]} : {}
const photo = (key, width, radius) => (get, changed) => ({
  style:[`width: min(100%, ${width}px)`, ...(radius ? [`border-radius: ${radius}px`] : [])], children:scene(key, get), ...ground(changed)
})
const shapes = {
  citrus:'<circle cx="32" cy="32" r="27" /><path d="M32 13v38M13 32h38M19 19l26 26M45 19 19 45" />',
  leaf:'<path d="M14 50C14 26 28 12 52 12 52 36 38 50 14 50ZM14 50 40 24" />',
  berry:'<circle cx="22" cy="28" r="11" /><circle cx="43" cy="28" r="11" /><circle cx="32" cy="46" r="11" />'
}
// A background shows a finished hero with a heading inside, and stays plain without one.
const backdrop = key => get => get('headline').trim() ? {children:[`<h2>${word(get('headline'))}</h2>`]}
  : {style:['min-height: 420px', 'background: #0c162a'], children:['<!-- Your content goes here, in front of the background. -->']}
const line = path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${path}" /></svg>`
// The library's own button inside another element.
const button = (text, attributes = '', kind = '') => [`<rdev-button${kind}>`, `  <button type="button"${attributes}>${text}</button>`, '</rdev-button>']
// One line of large text.
const headline = (children, box = []) => ({wrap:'<h2>', box:['font-size: clamp(40px, 8vw, 80px)', ...box], children})
// White text for a dark field.
const fieldInk = (name, get) => !get(name + '-ink') && get(name + '-field') && ink(get(name + '-field'), '#20251f') === '#ffffff' ? [name + '-ink: #ffffff'] : []
const dark = ink => ['padding: 48px', 'background: #101a2e', `color: ${ink}`]
const winter = [['aurora', 'Green northern lights over a forest', 'Northern lights', 'Three nights by the fjord.'], ['cabin', 'A lit cabin in the mountains at night', 'Cabin weekend', 'Two quiet evenings in the mountains.'], ['milky-way', 'The Milky Way over desert rocks', 'Desert stars', 'Four nights without a street lamp.'], ['ice-cave', 'Blue walls of an ice cave', 'Blue ice', 'A day walk under the glacier.'], ['balloons', 'Hot air balloons at sunrise', 'First balloon', 'Up before the sun, down for breakfast.']]
const tripCard = (i, extra = '') => { const [photo, alt, title, text] = winter[i]; return [`<rdev-card${extra}>`, '  ' + image(photo, alt), '  <div>', `    <h3><a href="#${photo}">${title}</a></h3>`, `    <p>${text}</p>`, '  </div>', '</rdev-card>'] }
const inside = lines => lines.map(line => '  ' + line)
const control = key => get => {
  const [before, children] = fieldParts(key, {get})
  return {before:before.split('\n'), children}
}

export const examples = {
  toss(get, changed) {
    const typed = list(get('words'))
    const preset = panels.toss.presets.some(({values}) => values.words === get('words'))
    // The preset lists are long. Four words show every pill color.
    const words = preset ? typed.slice(0, 4) : typed
    const shape = shapes[get('shape')]
    return {
      style:[
        ...(changed('--toss-field') ? [`background: ${changed('--toss-field')}`] : []),
        ...[1, 2, 3, 4].flatMap(i => { const color = changed('--pill-' + i); return color ? [`--pill-${i}: ${color}`, `--pill-${i}-ink: ${ink(color)}`] : [] })
      ],
      children:[
        '<!-- data-fixed keeps an item in the middle. The others fall and can be thrown. -->',
        `<strong data-fixed>${word(get('headline'))}</strong>`,
        ...words.map(text => `<button type="button">${word(text)}</button>`),
        ...(shape ? [`<span aria-hidden="true"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4">${shape}</svg></span>`] : [])
      ]
    }
  },
  toast:() => ({
    uses:['button'], before:button('Save settings', ' id="save" @click="save"'),
    children:['<!-- Notices appear in the corner of the page. Screen readers hear them from this region. -->',
      '<div role="status" aria-live="polite" aria-atomic="false" aria-relevant="additions"></div>'],
    script:['function save() {', '  // Text, then an optional button and what it does.',
      "  element.show('Settings saved', 'Undo', () => element.show('Save undone'))", '}']
  }),
  pile:() => ({
    style:['max-width: 640px', 'padding-bottom: 60vh'],
    children:['<!-- Scroll the page: each card stops at the top and the next one lands on it. -->',
      ...[['Sleep in', 'Breakfast stays on the table until ten.'], ['Walk out', 'Two or three hours on foot with a local guide.'], ['Look up', 'We drive until the last street lamp is gone.']]
        .flatMap(([title, text]) => ['<article>', `  <h2>${title}</h2>`, `  <p>${text}</p>`, '</article>'])]
  }),
  contour:(get, changed) => ({
    style:changed('--ground') ? [`background: ${changed('--ground')}`, `color: ${ink(changed('--ground'), '#183d31')}`] : [],
    children:[`<h2>${word(get('headline'))}</h2>`]
  }),
  roam(get) {
    const set = sets[get('photos')]
    return {
      before:[`<h2>${word(get('title'))}</h2>`],
      host:'tabindex="0" role="region" aria-label="Photo archive. Drag or use arrow keys."',
      children:['<!-- One link per photo. Add as many as you like. -->',
        ...(set ? set.map(name => [name, photos[name]]) : archive).map(([name, label]) => `<a href="/photos/${name}.webp">${image(name, '')}${label}</a>`)]
    }
  },
  glimpse:get => ({
    before:[`<h2>${word(get('title'))}</h2>`],
    children:['<!-- The photo in each link appears next to the pointer. -->',
      ...list(get('places')).slice(0, 8).map((name, i) => `<a href="/photos/${places[i][0]}.webp">${image(places[i][0], '')}<strong>${word(name)}</strong>${places[i][1]}</a>`)]
  }),
  peek:get => ({
    children:['<!-- First the visible side, then the one you reveal. -->',
      `<div>${image(get('day'))}<h2>${twoLines(get('day-text'))}</h2></div>`,
      `<div>${image(get('night'))}<h2>${twoLines(get('night-text'))}</h2></div>`]
  }),
  trail:get => ({
    host:'tabindex="0" aria-label="Festival photographs"',
    children:['<!-- These photos follow the pointer. Place them before the text. -->',
      ...sets[get('photos')].map(name => image(name, '')), `<h2>${word(get('title'))}</h2>`]
  }),
  pointer:get => ({
    children:[`<h2>${word(get('name'))}</h2>`, '<div>',
      '  <!-- The pointer shows the word from data-pointer. -->',
      ...[['eruption', 'Where the Earth Opens'], ['wave', 'Undertow']].map(([name, title]) => `  <a href="/photos/${name}.webp" data-pointer="${word(get('cursor')).replaceAll('"', '&quot;')}">${image(name)}${title}</a>`),
      `  <a href="/photos/aurora.webp" data-pointer="Play">${image('aurora')}After Dark</a>`,
      '  <!-- "Drag" makes a row that people can pull sideways. -->',
      '  <div data-pointer="Drag" tabindex="0" role="region" aria-label="Location stills">',
      ...['ice-cave', 'balloons', 'cabin'].map(name => '    ' + image(name)), '  </div>', '</div>']
  }),
  arc:() => ({
    children:[['balloons', 'Cappadocia'], ['cabin-2x', 'Lapland'], ['eruption', 'Iceland'], ['tiger', 'Bengal'], ['lorikeet', 'Queensland'], ['jellyfish', 'Okinawa']]
      .map(([name, place]) => `<figure>${image(name)}<figcaption>${place}</figcaption></figure>`)
  }),
  bento:() => ({
    children:['<!-- The button opens the tile. Its details come right after it. -->',
      ...[['tiger', 'Ravi', 'Bengal tiger', 'His striped coat helps him disappear into tall grass.'],
        ['fox', 'Fern', 'Red fox', 'Her ears pick up the movement of mice under snow.'],
        ['lorikeet', 'Pip', 'Rainbow lorikeet', 'He collects nectar with the brush at the tip of his tongue.'],
        ['sun-parrot', 'Mango', 'Sun conure', 'Wild conures call to stay together in flight.'],
        ['jellyfish', 'The drift', 'Moon jellies', 'A group of jellyfish is called a bloom.']]
        .map(([photo, name, kind, text]) => `<article><button type="button">${image(photo, '')}<strong>${name}</strong><span>${kind}</span></button><p>${text}</p></article>`)]
  }),
  chapters:() => ({
    children:['<!-- Scroll the page. Each photo wipes over the previous one next to its text. -->',
      ...[['night-seat', 'Sleeper train seat', '21:00', 'The platform slips away', 'Our reflections follow us past the last lit windows of Vienna.'],
        ['night-cabin', 'Sleeper train cabin', '02:00', 'Somewhere in the Alps', 'The silence wakes me. We have stopped beside a wall of stone.'],
        ['night-bunk', 'Sleeper train bunk', '07:00', 'Breakfast on the lagoon', 'I pull up the blind. Water on both sides, then the first roofs of Venice.']]
        .map(([photo, alt, time, title, text]) => `<article>${image(photo, alt)}<time>${time}</time><h2>${title}</h2><p>${text}</p></article>`)]
  }),
  reveal:() => ({
    children:['<!-- Scroll down: the items arrive one after another. -->',
      ...[['cabin-2x', 'Cabin nights', '5 days'], ['ice-cave', 'Under the glacier', '4 days'], ['milky-way', 'Desert, no moon', '6 days'], ['volcano', 'First light', '7 days']]
        .map(([photo, title, days]) => `<article>${image(photo)}<h3>${title}</h3>${days}</article>`)]
  }),
  sideways:() => ({
    children:['<!-- Scroll down the page and the photos move sideways. -->',
      ...[['volcano', 'The crater', 'Iceland'], ['eruption', 'New rock', 'Iceland'], ['ice-cave', 'Blue vault', 'Iceland'], ['wave', 'Breakwater', 'North Atlantic'], ['milky-way', 'Deep field', 'Northern sky']]
        .map(([photo, title, place]) => `<figure>${image(photo, title)}<figcaption><em>${title}</em>${place}</figcaption></figure>`)]
  }),
  ticker:get => ({
    children:list(get('words')).map(text => `<span>${word(text)}</span>`)
  }),
  split:() => ({
    children:['<!-- The first one is on the left of the line, the second one on the right. -->',
      '<figure><img src="/photos/aurora.webp" alt="Northern lights as the eye sees them, pale and gray" style="filter: saturate(.28) brightness(.62)"><figcaption>Your eye</figcaption></figure>',
      '<figure><img src="/photos/aurora.webp" alt="The same lights in a photo, green and purple"><figcaption>Camera</figcaption></figure>']
  }),
  badge:() => ({
    children:[`<div>SPEAKER / 04${image('fox')}<strong>Marta Lis</strong>Wildlife photographer</div>`,
      '<!-- The other side. A click or Enter turns the card. -->',
      '<div slot="back">FRIDAY / ROOM 02<strong>Light at dawn</strong>How to photograph wildlife</div>']
  }),
  canopy:() => ({
    uses:['aurora'],
    children:['<!-- The bar hides when you scroll down and floats back when you scroll up. -->',
      '<header>', '  <b>Norda</b>', '  <nav>', '    <a href="#trips">Trips</a>', '    <a href="#days">How it works</a>', '    <a href="#faq">Questions</a>', '  </nav>', '  <a href="#plan">Plan a trip</a>', '</header>'],
    after:['<!-- Any page to scroll. -->', '<rdev-aurora style="min-height: 200vh; padding-top: 30vh; align-items: start">', '  <h2>Stay up for the sky.</h2>', '</rdev-aurora>']
  }),
  expand(get) {
    const [first, ...rest] = get('headline').trim().split(/\s+/)
    return {
      children:['<!-- Scroll down: the photo grows from a small card to the full window. -->', '<div>',
        `  <h1><span>${word(first)}</span> <span>${word(rest.join(' '))}</span></h1>`, `  ${image('balloons', 'Hot air balloons in flight')}`,
        `  <article><h2>${word(get('caption'))}</h2>Sunrise balloon flights over Cappadocia</article>`, '</div>']
    }
  },
  curtain:() => ({
    children:['<main><h1>Have a project<br>in mind?</h1><p>Tell us what you’re making and when it needs to launch.</p></main>',
      '<!-- Scroll to the end: the cover lifts and shows this part. -->',
      '<footer><strong>Formline</strong><p>Independent design studio, Manchester<br><a href="mailto:work@formline.example">Email us</a></p></footer>']
  }),
  wake:() => ({
    style:['height: 420px'], host:'tabindex="0" role="group" aria-label="Press Enter to make a ripple"',
    children:[
      '<!-- The water reads the pixels of the photo. A photo from another address needs crossorigin. -->',
      image('wave', 'A breaking ocean wave').replace('<img', '<img crossorigin="anonymous"')
    ]
  }),
  drift:() => ({
    style:['max-width: 420px', 'aspect-ratio: 6 / 5', 'border-radius: 24px'],
    children:['<!-- Inside a link the photo reacts to the whole link. -->', image('cabin-2x', 'Cabin under the northern lights')]
  }),
  bevel:photo('bevel', 440, 12),
  press:photo('press', 440, 12),
  raster:photo('raster', 420, 0),
  diorama:photo('diorama', 390, 0),
  slats:photo('slats', 400, 0),
  prism:photo('prism', 420, 8),
  halftone:(get, changed) => ({
    ...photo('halftone', 440, 12)(get, changed),
    ...(get('material') === 'text' ? {style:[], children:[`<strong style="display: block; padding: .6em; background: #f2e9d5; color: #242124; font-size: 6rem; line-height: 1">${word(get('headline'))}</strong>`]} : {})
  }),
  fragment:(get, changed) => ({style:['width: min(60%, 264px)', 'margin: 24px'], children:scene('fragment', get), ...ground(changed)}),
  'card-fan':(get, changed) => ({uses:['holo'], children:scene('card-fan', get), ...ground(changed)}),
  lenticular:photo('lenticular', 440, 5),
  aperture:photo('aperture', 440, 5),
  peel:photo('peel', 440, 5),
  seam:get => ({style:['max-width: 860px'], children:scene('seam', get)}),
  holo:(get, changed) => ({
    children:[
      '<!-- A finished card. A single photo works too. -->', '<article>', `  <h3>${word(get('headline'))}</h3>`, '  ' + image(get('photo')),
      `  <div><span>Realm</span><span>${word(get('realm'))}</span></div>`, `  <p>${word(get('story'))}</p>`, '  <small>25/25</small>', '</article>'
    ], ...ground(changed)
  }),
  orbit:() => ({
    children:['<small>STUDIO / PRO PLAN</small>', '<h3>$49</h3>', '<span>per month</span>', '<p>Unlimited projects<br>Priority support</p>', '<button type="button">Choose Pro</button>']
  }),
  stack:(get, changed) => ({
    style:['width: 180px', 'margin: 24px'], children:['balloons', 'jellyfish', 'eruption', 'lorikeet', 'cabin-2x'].map(name => image(name)), ...ground(changed)
  }),
  glow:get => ({
    children:glowCards.flatMap(([name,,, color], i) => [
      get('each') === 'false' ? '<article>' : `<article style="--glow-color: ${color}">`,
      '  ' + icon(name).replace(/<svg[^>]*>/, '<svg viewBox="0 0 24 24" aria-hidden="true">'),
      `  <h3>${word(get('title' + i))}</h3>`, `  <p>${word(get('body' + i))}</p>`, '</article>'
    ])
  }),
  rotor:get => ({
    ...headline(list(get('words')).map(text => `<span>${word(text)}</span>`)), before:['We build sites that<br>']
  }),
  swell:get => ({
    // The letters change their weight, so the font has to be a variable one.
    ...headline([word(get('headline'))], ['font-family: system-ui', 'text-align: center'])
  }),
  assemble:get => headline([word(get('headline'))]),
  cipher:get => headline([word(get('headline'))]),
  counter(get) {
    const decimals = Number(get('decimals'))
    const number = Number(get('value') || 24860)
    const text = Number.isFinite(number) ? number.toLocaleString(get('locale') || 'en', {minimumFractionDigits:decimals, maximumFractionDigits:decimals}) : '0'
    return {wrap:'<p>', box:['font-size: clamp(48px, 10vw, 96px)'], children:[escapeField(get('prefix') + text + get('suffix'))]}
  },
  ripple:get => headline([word(get('headline'))], dark(get('ink'))),
  echo:get => headline([word(get('headline'))], dark(get('ink'))),
  spotlight:get => headline([word(get('headline')) + '<br>', word(get('second'))], dark('#eef3fb')),
  squish:() => ({
    children:[
      '<!-- The drops keep away from everything with data-squish-avoid. -->',
      '<h2 data-squish-avoid>Go on,<br>squish it.</h2>',
      '<p data-squish-avoid>Mess-free sensory play kits for toddlers.</p>',
      '<a data-squish-avoid href="#recipe">Build a bag</a>'
    ]
  }),
  fluid:get => ({
    children:['<small>GDAŃSK • 18–20 VII 2027</small>', `<h2>${twoLines(get('headline'))}</h2>`, '<button type="button">View lineup</button>']
  }),
  beams:get => ({
    children:['<small>SONO / LAUNCH 09.04</small>', `<h2>${word(get('headline'))}</h2>`, '<p>Meet S2 headphones with active noise cancellation and 60 hours of battery life.</p>']
  }),
  warp:get => ({
    children:['<small>LIVE STREAM / 21:00</small>', `<h2>${word(get('headline'))}</h2>`, '<button type="button">Set reminder</button>']
  }),
  dots:backdrop('dots'),
  aurora:backdrop('aurora'),
  flow:backdrop('flow'),
  tug:() => ({
    children:['<a href="mailto:office@bayform.example" aria-label="Email the office">', '  ' + line('M2 5h20v14H2zM2 5l10 9L22 5'), '</a>']
  }),
  roll:get => ({uses:['button'], children:button(word(get('text')))}),
  shine:() => ({uses:['button'], children:button('Gift card')}),
  'press-button':get => ({uses:['button'], children:button(word(get('text')), ` aria-label="Skip ${word(get('text'))}"`)}),
  burst:() => ({
    uses:['button'],
    children:['<!-- aria-pressed turns the button into a switch: saved or not saved. -->', '<rdev-button kind="quiet">', '  <button type="button" aria-pressed="false">', `    ${line('M12 21L3 12C-2 4 7 0 12 6C17 0 26 4 21 12Z')}`, '    Save', '  </button>', '</rdev-button>']
  }),
  hold:() => ({
    uses:['button'], on:{confirm:'remove'}, script:['function remove() {', '  // Runs only after a full hold. Delete the profile here.', '}'],
    children:button('Hold to delete', '', ' kind="danger"')
  }),
  submit:() => ({
    uses:['button'], on:{click:'send'},
    script:['async function send() {', '  // Put your own request here. The timer only stands in for it.', '  await new Promise(resolve => setTimeout(resolve, 1400))', '  element.done() // or element.fail() when it did not work', '}'],
    children:button('Subscribe').map(line => line.replace('type="button"', 'type="submit"'))
  }),
  segment:() => ({
    host:'role="group" aria-label="Billing"', on:{change:'choose'},
    script:['function choose(event) {', '  console.log(event.detail.value) // "month" or "year"', '}'],
    children:['<button type="button" value="month" aria-pressed="true">Monthly</button>', '<button type="button" value="year" aria-pressed="false">Yearly</button>']
  }),
  morph(get) {
    const icon = ['play', 'plus'].includes(get('icon')) ? get('icon') : 'menu'
    const menu = icon === 'menu'
    const [label, path] = {menu:['Menu', 'M4 6h16M4 12h16M4 18h16'], play:['Play', 'M5 3L21 12L5 21Z'], plus:['Add to list', 'M12 4v16M4 12h16']}[icon]
    return {
      uses:['button'],
      children:['<!-- The icon inside shows until the script loads. -->', '<rdev-button icon>', `  <button type="button" aria-label="${label}" aria-${menu ? 'expanded' : 'pressed'}="false">`, `    ${line(path)}`, '  </button>', '</rdev-button>']
    }
  },
  trace:() => ({uses:['button'], children:button('Share', '', ' kind="quiet"')}),
  transition:() => ({
    style:['max-width: 340px'],
    children:['<!-- Both pages need @view-transition { navigation: auto; } in their CSS. -->', '<figure>', `  ${image('volcano-morning')}`, '</figure>', '<h2>Fire line</h2>'],
    after:['<!-- Link to your second page, with its own rdev-transition, photo and h2. -->', '<a href="?">Open the story</a>']
  }),
  sidebar:() => ({
    children:[
      '<nav aria-label="Shop">',
      ...[['orders', 'Orders', 'M4 3h16v18H4zM8 9h8M8 14h8'], ['queue', 'Today’s queue', 'M12 3a9 9 0 1 0 .1 0M12 7v6l4 2'], ['paper', 'Paper stock', 'M4 5h16v12H4zM5 21h14']]
        .flatMap(([id, name, path], i) => [`  <a href="#${id}"${i ? '' : ' aria-current="page"'}>`, `    ${line(path)}`, `    <span>${name}</span>`, '  </a>']),
      '</nav>', '<main>', '  <h1>Orders</h1>', '  <ul>',
      ...[['09:30', 'Elm Bakery', 'Trim posters'], ['11:15', 'June Hall', 'Check ink coverage'], ['14:00', 'Park Radio', 'Fold invitations']]
        .map(([time, name, job]) => `    <li>${time}<br><strong>${name}</strong><br>${job}</li>`),
      '  </ul>', '</main>'
    ]
  }),
  bubble:() => ({
    host:'role="navigation" aria-label="My space"', on:{change:'open'},
    script:['function open(event) {', '  console.log(event.detail.value) // for example "Albums"', '}'],
    children:['Home', 'Albums', 'Favorites', 'Recent', 'Archive'].map((name, i) => `<button type="button" aria-pressed="${!i}">${name}</button>`)
  }),
  dock:get => ({
    style:get('colorful') || get('--dock-icon') !== '' && get('--dock-icon') !== 'null' ? [] : ['--dock-icon: white'],
    children:icons.flatMap(icon => {
      const [, label] = icon.match(/aria-label="([^"]*)"/)
      const [, path] = icon.match(/ d="([^"]*)"/)
      return [`<button type="button" aria-label="${label}">`, `  ${line(path)}`, '</button>']
    })
  }),
  tabs:() => ({
    children:['<div aria-label="Studio">', '  <button type="button">Projects</button>', '  <button type="button">Clients</button>', '  <button type="button">Team</button>', '</div>', '<!-- One panel per button, in the same order. -->', '<p>Fire line, Low tide and Night train</p>', '<p>Atlas Journal, Elm Bakery</p>', '<p>Jane Doe, Sam Hill</p>']
  }),
  menu:() => ({
    children:['<button type="button">Actions</button>', '<div hidden>', '  <button type="button">View details</button>', '  <button type="button">Favorite</button>', '  <hr>', '  <button type="button" data-danger>Archive</button>', '</div>']
  }),
  drawer:() => ({
    uses:['button'],
    children:[...button('Details', ' data-open-drawer'), '<dialog aria-labelledby="drawer-title">', `  ${image('volcano-morning')}`, '  <h2 id="drawer-title">Fire line</h2>', '  <p>Atlas Journal · 48 frames</p>', ...inside(button('Close', ' data-close')), '</dialog>']
  }),
  dialog:() => ({
    uses:['button'],
    children:[...button('Details', ' commandfor="info" command="show-modal"'), '<dialog id="info" aria-labelledby="info-title" closedby="any">', '  <h2 id="info-title">Export details</h2>', '  <p>24 photos · 86 MB</p>', '  <form method="dialog">', '    <rdev-button><button autofocus data-close>Close</button></rdev-button>', '  </form>', '</dialog>']
  }),
  tooltip:() => ({
    uses:['button'],
    children:[...button('Queue', ' aria-describedby="hint"'), '<span id="hint" role="tooltip" hidden>Review the saved settings</span>']
  }),
  spill:() => ({
    uses:['button'],
    children:['<rdev-button>', `  <a href="#book">Save a place ${line('M4 12h16m-6-6 6 6-6 6')}</a>`, '</rdev-button>']
  }),
  fold:() => ({
    children:[['What if we see no lights?', 'It happens. You come back free the same winter.'], ['How cold does it get?', 'Between −5 and −25 °C. We lend you a down jacket, boots and mittens.'], ['Can I come alone?', 'Yes, about half of our guests do. You get your own room at no extra cost.']]
      .flatMap(([question, answer], i) => [`<details${i ? '' : ' open'}>`, `  <summary>${question}</summary>`, `  <p>${answer}</p>`, '</details>'])
  }),
  header:get => ({
    uses:['button'],
    children:['<header>', `  <a href="/">${word(get('caption'))}</a>`, '  <nav aria-label="Main">', '    <a href="#trips" aria-current="page">Trips</a>', '    <a href="#dates">Dates</a>', '    <a href="#prices">Prices</a>', '    <a href="#questions">Questions</a>', '  </nav>', '  <rdev-button size="small"><button type="button">Book</button></rdev-button>', '</header>']
  }),
  footer:get => ({
    children:['<footer>', '  <div>', `    <strong>${word(get('caption'))}</strong>`, `    <p>${word(get('body'))}</p>`, '  </div>', '  <nav aria-label="Trips">', '    <h2>Trips</h2>', '    <ul>', '      <li><a href="#aurora">Northern lights</a></li>', '      <li><a href="#cabin">Cabin weekend</a></li>', '      <li><a href="#stars">Desert stars</a></li>', '    </ul>', '  </nav>', '  <nav aria-label="Help">', '    <h2>Help</h2>', '    <ul>', '      <li><a href="#pack">What to pack</a></li>', '      <li><a href="#pay">Paying</a></li>', '      <li><a href="#contact">Contact</a></li>', '    </ul>', '  </nav>', '  <small><span>Storgata 12, Tromsø</span><a href="#privacy">Privacy</a></small>', '</footer>']
  }),
  grid:get => ({
    uses:['card'],
    children:['<!-- data-wide takes two columns when there is room. -->', ...tripCard(0, ' data-wide'), ...tripCard(1), ...tripCard(2), ...tripCard(3, ' data-wide')]
  }),
  carousel:() => ({
    uses:['card'], host:'label="Winter trips"',
    children:['<ul>', ...[0, 1, 2, 3, 4].flatMap(i => ['  <li>', ...tripCard(i).map(line => '    ' + line), '  </li>']), '</ul>']
  }),
  table:() => ({
    children:['<table>', '  <caption>Winter trips</caption>', '  <thead>', '    <tr>', '      <th scope="col">Trip</th>', '      <th scope="col">Leaves</th>', '      <th scope="col" data-number>Places</th>', '      <th scope="col" data-number>Price</th>', '    </tr>', '  </thead>', '  <tbody>',
      '    <!-- data-value sorts a date by time, not by its letters. -->',
      ...[['Northern lights', '2027-02-12', 'February 12', 6, '€840'], ['Cabin weekend', '2027-03-05', 'March 5', 2, '€310'], ['Desert stars', '2027-04-09', 'April 9', 11, '€990'], ['Blue ice', '2027-01-22', 'January 22', 4, '€520']]
        .flatMap(([name, day, leaves, places, price]) => ['    <tr>', `      <th scope="row">${name}</th>`, `      <td data-value="${day}">${leaves}</td>`, `      <td data-number>${places}</td>`, `      <td data-number>${price}</td>`, '    </tr>']), '  </tbody>', '</table>']
  }),
  board:() => ({
    uses:['button'], after:button('Next act', ' @click="next"'),
    script:['function next() {', '  element.index = (element.index + 1) % 3', '}'],
    children:[
      '<div data-tone="1">', '  ' + image('singer', 'A singer at the microphone', ' style="object-position: 60% 40%"'), '  <h2>Night<br>Swim</h2>', '  <time>21:00</time>', '</div>',
      '<div data-tone="3">', '  ' + image('guitar', 'A guitar player on stage in a cloud of light', ' style="object-position: 20% 60%"'), '  <h2>Paper<br>Moth</h2>', '  <time>20:30</time>', '</div>',
      '<div data-tone="2">', '  ' + image('decks', 'A hand over a turntable in pink light', ' style="object-position: 50% 50%"'), '  <h2>Low<br>Orbit</h2>', '  <time>22:00</time>', '</div>',
    ]
  }),
  chart:() => ({
    children:['<table>', '  <caption>Nights sold</caption>', '  <thead>', '    <tr>', '      <th scope="col">Month</th>', '      <th scope="col">This winter</th>', '      <th scope="col">Last winter</th>', '    </tr>', '  </thead>', '  <tbody>',
      ...[['Oct', 58, 49], ['Nov', 96, 72], ['Dec', 141, 118], ['Jan', 163, 127], ['Feb', 187, 139], ['Mar', 122, 131]]
        .flatMap(([month, now, before]) => ['    <tr>', `      <th scope="row">${month}</th>`, `      <td>${now}</td>`, `      <td>${before}</td>`, '    </tr>']), '  </tbody>', '</table>']
  }),
  breadcrumbs:() => ({
    children:['<nav aria-label="Breadcrumbs">', '  <ol>', '    <li><a href="/">Nordlys</a></li>', '    <li><a href="#trips">Trips</a></li>', '    <li><a href="#norway">Norway</a></li>', '    <li><a href="#winter">Winter 2027</a></li>', '    <li><a href="#aurora" aria-current="page">Northern lights</a></li>', '  </ol>', '</nav>']
  }),
  pagination:() => ({
    on:{change:'turn'},
    script:['function turn(event) {', '  // Load this page of your list here.', "  console.log('Page ' + event.detail.page)", '}'],
    children:['<!-- Shown only until the script loads. -->', '<a href="?page=2">Next page</a>']
  }),
  skeleton:() => ({
    uses:['grid', 'card', 'button'], wrap:'<div>', shared:true, host:'label="Loading trips"',
    script:['function load() {', "  // Set loading before you ask for data and remove it when it comes.", "  element.toggleAttribute('loading')", '}'],
    children:['<rdev-grid>', ...inside([0, 1, 2].flatMap(i => tripCard(i))), '</rdev-grid>'],
    after:button('Loading or ready', ' id="load" @click="load"')
  }),
  empty:get => ({
    uses:['button'],
    children:[`<h2>${word(get('caption'))}</h2>`, `<p>${word(get('body'))}</p>`, ...button('See September')]
  }),
  button:get => ({
    wrap:'<div>', box:['display: flex', 'flex-wrap: wrap', 'gap: 14px'], shared:true, children:[`<button type="button">${word(get('caption'))}</button>`],
    after:['<rdev-button kind="quiet"><button type="button">Preview</button></rdev-button>', '<rdev-button kind="text"><a href="#later">Not now</a></rdev-button>', '<rdev-button kind="danger"><button type="button">Delete</button></rdev-button>',
      '<!-- An icon alone needs a name. -->', '<rdev-button kind="quiet" icon>', '  <button type="button" aria-label="Add">', '    ' + line('M12 5v14M5 12h14'), '  </button>', '</rdev-button>',
      '<!-- Set aria-busy while you save. -->', '<rdev-button><button type="button" aria-busy="true">Saving</button></rdev-button>']
  }),
  field:get => ({
    uses:['grid'], wrap:'<rdev-grid>', shared:true,
    children:[`<label for="email">${word(get('caption'))}</label>`, '<input id="email" type="email" name="email" autocomplete="email" required>', `<p data-hint>${word(get('hint'))}</p>`, '<!-- Shows when the field is left with a mistake. -->', `<p data-error>${word(get('error'))}</p>`],
    after:['<rdev-field>', '  <label for="trip">Trip</label>', '  <select id="trip" name="trip">', '    <option value="aurora">Northern lights, February</option>', '    <option value="cabin">Cabin weekend, March</option>', '    <option value="stars">Desert stars, April</option>', '  </select>', '</rdev-field>',
      '<rdev-field>', '  <label for="note">Anything we should know?</label>', '  <textarea id="note" name="note" placeholder="Food, health, fear of the dark"></textarea>', '</rdev-field>']
  }),
  choice:get => ({
    children:['<fieldset>', `  <legend>${word(get('caption'))}</legend>`, '  <label>', '    <input type="radio" name="camera" value="own" checked>', `    <span>${word(get('option0'))}</span>`, '    <small>Any camera with a manual mode</small>', '  </label>', '  <label>', '    <input type="radio" name="camera" value="rent">', `    <span>${word(get('option1'))}</span>`, '    <small>Full frame, tripod and two lenses</small>', '  </label>', '</fieldset>']
  }),
  card:get => ({
    uses:['grid', 'label'], wrap:'<rdev-grid>', shared:true,
    children:[image('aurora', 'Green northern lights over a forest'), '<div>', '  <rdev-label tone="good">6 places left</rdev-label>', `  <h3><a href="#aurora">${word(get('caption'))}</a></h3>`, `  <p>${word(get('body'))}</p>`, '</div>'],
    after:tripCard(1)
  }),
  label:get => ({
    wrap:'<div>', shared:true, children:[word(get('caption'))],
    after:['<rdev-label>Draft</rdev-label>', '<rdev-label tone="accent">New</rdev-label>', '<rdev-label tone="warning">Waiting</rdev-label>', '<rdev-label tone="bad">Cancelled</rdev-label>']
  }),
  alert:get => ({
    uses:['grid', 'button'], wrap:'<rdev-grid>', shared:true,
    children:[`<strong>${word(get('caption'))}</strong>`, `<p>${word(get('body'))}</p>`],
    after:['<rdev-alert tone="bad">', '  <strong>The payment did not go through</strong>', '  <p>Your place is held until midnight.</p>', '  <rdev-button kind="quiet" size="small"><button type="button">Pay again</button></rdev-button>', '</rdev-alert>']
  }),
  avatar:() => ({
    children:[image('lorikeet', 'Pip'), '<!-- Initials need a name for screen readers. -->', '<span role="img" aria-label="Ida Moen">IM</span>', image('tiger', 'Theo'), '<span role="img" aria-label="and 4 more">+4</span>']
  }),
  combobox:() => ({
    before:['<label for="place">Where to?</label>'],
    children:['<select id="place" name="place">', '  <!-- An empty option lets people clear the field. -->', '  <option value=""></option>',
      ...[['Mountains', ['bromo', 'Mount Bromo', 'Indonesia', 'volcano-morning'], ['etna', 'Etna', 'Italy', 'eruption']], ['Islands', ['acores', 'Açores', 'Portugal', 'wave'], ['vatnajokull', 'Vatnajökull', 'Iceland', 'ice-cave']]]
        .flatMap(([group, ...rows]) => [`  <optgroup label="${group}">`, ...rows.map(([value, name, note, photo]) => `    <option value="${value}" data-note="${note}" data-image="/photos/${photo}.webp">${name}</option>`), '  </optgroup>']), '</select>']
  }),
  calendar:() => ({
    children:['<input type="date" name="from" aria-label="From">', '<input type="date" name="to" aria-label="To">']
  }),
  command:() => ({
    uses:['button'], on:{run:'run'},
    script:['function run(event) {', '  console.log(event.detail.value) // for example "weekend"', '}'],
    children:[...button('Open as a window', ' data-open-command'), '<dialog aria-label="Commands" closedby="any">', '  <div>',
      '    <section aria-label="Trip">', '      <button type="button" value="weekend" data-words="dates book">Go next weekend <small>Fills in the calendar</small></button>', '      <!-- Opens the section with the same data-page. -->', '      <button type="button" data-page="place">Change the place <small>Bromo, Tromsø</small></button>', '    </section>',
      '    <section aria-label="Page">', '      <button type="button" value="link">Copy the link <small>Send it to a friend</small></button>', '    </section>',
      '    <section aria-label="Place" data-page="place">', '      <button type="button" value="bromo">Mount Bromo <small>Indonesia</small></button>', '      <button type="button" value="tromso">Tromsø <small>Norway</small></button>', '    </section>', '  </div>', '</dialog>']
  }),
  passcode:() => ({
    before:['<label for="code">Enter the code</label>'], on:{complete:'check'},
    script:['function check(event) {', "  element.wait('Checking the code')", '  // Ask your server here instead.', '  setTimeout(() => {', "    if (event.detail.code === '246810') element.done('Code accepted')", "    else element.fail('That code is not right. Type it again.')", '  }, 900)', '}'],
    children:['<input id="code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6">']
  }),
  stepper:() => ({
    children:['<input id="people" name="people" type="number" min="1" max="24" value="2">'], after:['<label for="people">people</label>']
  }),
  tags:() => ({
    before:['<label for="topics">Topics</label>'],
    children:['<input id="topics" name="topics" type="text" value="Sunrise, Hiking">']
  }),
  range:get => ({
    style:fieldInk('--range', get),
    before:['<label for="opacity">Opacity</label>'],
    children:['<input id="opacity" name="opacity" type="range" min="0" max="100" step="5" value="65">']
  }),
  color:get => ({
    style:fieldInk('--color', get),
    before:['<label for="accent">Accent</label>'],
    children:['<input id="accent" name="accent" type="color" value="#52ffc9">']
  }),
  switch:() => ({
    wrap:'<label>', before:['Include GPS'],
    children:['<input type="checkbox" role="switch" name="gps">']
  }),
  progress:() => ({
    children:['<!-- Without value the bar shows moving stripes: the time left is not known. -->', '<progress value="35" max="100" aria-label="Export"></progress>']
  }),
  autoplay:() => ({
    before:[image('lorikeet', photos.lorikeet, ' style="width: 100%; max-width: 420px"')], style:['max-width: 420px'],
    on:{input:'paint'},
    script:['function paint({ currentTarget }) {', "  const inputs = [...currentTarget.querySelectorAll('input')]", "  inputs.forEach(input => { input.previousElementSibling.value = input.value })", "  const filter = inputs.map(({ name, value }) => `${name}(${value})`).join(' ')", '  currentTarget.previousElementSibling.style.filter = filter', '}'],
    children:['<!-- data-autoplay holds the values that the pointer visits. -->',
      ...filters.flatMap(([name, label, min, max, start, stops]) => ['<label>', `  ${label} <output>${start}</output>`, `  <input name="${name}" type="range" min="${min}" max="${max}" step="0.01" value="${start}" data-autoplay="${stops}">`, '</label>'])]
  }),
  'file-drop':control('file-drop'),
  scale:get => ({...control('scale')(get), style:['width: min(100%, 300px)']}),
  signature:get => {
    const {before, children} = control('signature')(get)
    return {uses:['field'], wrap:'<rdev-field>', before, children}
  },
  magnet:get => ({
    host:'role="radiogroup" aria-labelledby="size"', before:[`<p id="size">${word(get('caption'))}</p>`], children:control('magnet')(get).children
  }),
  preset:() => ({complete:true, uses:['field', 'signature', 'scale', 'file-drop', 'receipt'], children:[
    '<form aria-label="Create preset">',
    '  <rdev-field>',
    '    <label for="preset-name">Preset name</label>',
    '    <rdev-signature><input id="preset-name" name="title" required pattern=".*\\S.*" maxlength="100" placeholder="e.g. Soft light"></rdev-signature>',
    '    <p data-error>Enter a preset name.</p>',
    '  </rdev-field>',
    '  <label for="preset-power">Intensity <span data-value aria-hidden="true">60%</span></label>',
    '  <rdev-scale><input id="preset-power" type="range" name="power" min="0" max="100" value="60" aria-valuetext="60%"></rdev-scale>',
    '  <label for="preset-image">Thumbnail <small>optional</small></label>',
    '  <rdev-file-drop><input id="preset-image" type="file" name="image" accept="image/*"></rdev-file-drop>',
    '  <button type="submit">Save preset</button>',
    '  <rdev-receipt></rdev-receipt>',
    '  <p role="alert"></p>',
    '</form>'
  ]}),
  receipt(get) {
    const message = `'${get('confirmation').replace(/[\\']/g, '\\$&').replaceAll('<', '\\u003c')}'`
    return {
      before:control('receipt')(get).before.flatMap(line => line.startsWith('<button') ? ['<rdev-button>', '  ' + line, '</rdev-button>'] : [line]), children:[], uses:['field', 'button'], shared:true,
      wrap:'<form @submit="save" @input="clear">', box:['display: grid', 'justify-items: start', 'gap: 14px'],
      script:['function clear() {', "  element.textContent = ''", '}', 'function save(event) {', '  event.preventDefault()', "  const name = event.currentTarget.elements.preset.value", '  // Save the name on your server first. Then show the message.', `  element.textContent = ${message}.replace('{name}', () => name)`, '}']
    }
  }
}
