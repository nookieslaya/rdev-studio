import {archive, content, escapeField, filters, ink, photos, sets} from './demos/content.js'
import {colors, icons} from './catalog.js'
import {glowCards} from './glow-cards.js'
import {icon} from './icons.js'
import {fieldParts} from './demos/fields.js'
import {panels} from './demos/panels.js'

// One short example per effect. The code card and Open in StackBlitz both use it, in all four formats.
// Each entry gets the panel values and returns:
//   css      styles that make the example look like the preview
//   children lines inside the element, written as HTML; comments become JSX comments
//   after    lines below the element, for example a page to scroll
//   before   lines above the element. `@click="name"` runs a function from `script`; the tag needs a class.
//            It works in `after` and `wrap` too
//   host     attributes of the element that it needs besides its settings
//   uses     other elements inside the example, such as ['holo']
//   wrap     opening tag of a box around everything, for example a dark background
//   on       events of the element and the function from `script` that each one runs
//   script   function lines. `element` is the custom element itself
const word = value => escapeField(value.trim())
const image = (name, alt = photos[name]) => `<img src="/photos/${name}.webp" alt="${alt}">`
// "Wake up slow." breaks before its last word, as in the preview.
const twoLines = value => word(value).replace(/ (?=\S+$)/, '<br>')
const places = [['ice-cave', 'Iceland'], ['milky-way', 'Chile'], ['balloons', 'Türkiye'], ['aurora', 'Norway'], ['volcano', 'USA'], ['wave', 'Portugal'], ['eruption', 'Iceland'], ['cabin', 'Finland']]
// The photos of the preview, one per line.
const scene = (key, get) => (content[key].markup?.({get}) ?? image(get('photo'))).split('\n').map(line => line.replace(/^ {2}/, ''))
// Photos on the background of the preview: the color of the preset, or dark.
const frame = '<div class="frame">'
const framed = (css, get) => css + `\n.frame { display: grid; place-items: center; padding: 48px 24px; background: ${get('ground') || '#101a2e'}; overflow: clip; }`
const pair = key => get => ({
  css:framed(`rdev-${key} {
  width: min(100%, 440px);
  border-radius: 5px;
  img:not([slot]) { aspect-ratio: 1.55; object-fit: cover; }
}`, get),
  wrap:frame, children:scene(key, get)
})
const single = (key, width, radius) => get => ({
  css:framed(`rdev-${key} { width: min(100%, ${width}px); border-radius: ${radius}px; }`, get),
  wrap:frame, children:scene(key, get)
})
// One line of large text on the dark background of the preview.
const headline = '<h2 class="headline">'
const onDark = (font, extra = '') => `.headline {
  margin: 0;
  padding: 80px 24px;
  background: #101a2e;
  color: #eef3fb;
  font: ${font};
  letter-spacing: -.04em;
  text-align: center;
}${extra}`
const shapes = {
  citrus:'<circle cx="32" cy="32" r="27" /><path d="M32 13v38M13 32h38M19 19l26 26M45 19 19 45" />',
  leaf:'<path d="M14 50C14 26 28 12 52 12 52 36 38 50 14 50ZM14 50 40 24" />',
  berry:'<circle cx="22" cy="28" r="11" /><circle cx="43" cy="28" r="11" /><circle cx="32" cy="46" r="11" />'
}

// A background with text at the bottom, or with room for your own content.
const backdrop = (key, get) => ({
  css:`rdev-${key} {
  display: grid;
  align-items: end;
  min-height: 420px;
  padding: 40px;
  background: #0c162a;
  color: #eef3fb;${get('headline').trim() ? '\n  h2 { max-width: 14ch; margin: 0; font: 500 clamp(32px, 5vw, 48px)/1.1 system-ui; letter-spacing: -.04em; }' : ''}
}`,
  children:get('headline').trim() ? [`<h2>${word(get('headline'))}</h2>`] : ['<!-- Your content goes here, in front of the background. -->']
})

// A photo beside a heading, a line of text and one button.
const beside = (name, {ground, color, button, extra = '', alt = photos[name]}, title, text) => ({
  css:`.product {
  display: grid;
  grid-template: 1fr auto 1fr / 1fr 1fr;
  align-items: start;
  justify-items: start;
  column-gap: 5vw;
  min-height: 420px;
  background: ${ground};
  color: ${color};
  font: 16px system-ui;
  > img { grid-row: 1 / -1; width: 100%; height: 100%; object-fit: cover; }
  h2 { align-self: end; margin: 0; font-size: clamp(36px, 6vw, 64px); line-height: 1; letter-spacing: -.05em; }
  p { margin: 16px 0 24px; }
  button { ${button} }${extra}
  @media (max-width: 600px) {
    grid-template: 200px auto auto 1fr / 1fr;
    padding-bottom: 24px;
    > img { grid-row: auto; }
    > :not(img) { margin-inline: 20px; }
    h2 { margin-top: 24px; }
  }
}`,
  wrap:'<section class="product">',
  before:[image(name, alt), `<h2>${title}</h2>`, `<p>${text}</p>`]
})
const pill = (background, color = 'white') => `padding: 14px 28px; border: 0; border-radius: 99px; background: ${background}; color: ${color}; font: 600 16px system-ui;`
const paper = {ground:'#f9f5e9', color:'#20231f'}
const deep = {ground:'#1b1c4b', color:'white'}
const player = ['Under the<br>surface', 'Low Tide, episode 8']
// A small light card in the middle, as in the previews of menus and dialogs.
const desk = (extra = '', head = false) => `.desk {
  display: grid;
  grid-template-columns: minmax(0, 340px);
  place-content: center;
  justify-items: center;
  gap: 18px;
  min-height: 320px;
  padding: 24px;
  background: #ecece4;
  color: #20251f;
  font: 16px system-ui;${head ? `
  > header { display: flex; align-items: center; gap: 16px; width: 100%; padding-bottom: 16px; border-bottom: 1px solid #cbcec5; }
  header img { width: 110px; height: 76px; border-radius: 14px; object-fit: cover; }` : ''}
}${extra}`
const trip = ['<header>', `  ${image('volcano-morning')}`, '  <span><strong>Fire line</strong><br>Iceland · 24 frames</span>', '</header>']
const green = 'min-height: 44px; padding: 0 22px; border: 0; border-radius: 99px; background: #234f42; color: white; font: 600 15px system-ui;'
const line = path => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}" /></svg>`
// White text when the chosen field background is dark.
const fieldInk = (selector, field) => field && ink(field, '#20251f') === '#ffffff' ? `\n${selector} { color: #ffffff; }` : ''
const strokes = size => `svg { width: ${size}px; height: ${size}px; fill: none; stroke: currentColor; stroke-width: 1.8; }`

// A card in the colors of the element inside it.
const card = (get, extra = '') => `.trip {
  display: grid;
  gap: 14px;
  box-sizing: border-box;
  width: min(100%, 440px);
  margin: 24px auto;
  padding: 24px;
  border-radius: ${get('--rdev-radius') || '10px'};
  background: ${get('--rdev-paper') || '#ffffff'};
  color: ${get('--rdev-ink') || '#1c2420'};
  font: 16px/1.45 system-ui;${extra && '\n  ' + extra}
}`

// The basics stand together, so the example sets their colors once for all of them.
const wears = get => ['accent', 'on-accent', 'paper', 'ink', 'pop', 'on-pop', 'radius', 'success', 'warning', 'error', 'success-soft', 'warning-soft', 'error-soft']
  .map(name => ['--rdev-' + name, get('--rdev-' + name)]).filter(([, value]) => /^[#\d]/.test(value)).map(([name, value]) => `${name}: ${value};`).join('\n  ')
const row = get => card(get, wears(get)).replace('display: grid;', 'display: flex;\n  flex-wrap: wrap;\n  align-items: center;')
// Parts of a whole page, on paper unless they bring their own.
const site = (get, paper = true) => `.page {
  max-width: 960px;
  margin: 24px auto;${paper ? `
  background: ${get('--rdev-paper') || '#ffffff'};` : ''}
  color: ${get('--rdev-ink') || '#1c2420'};
  font: 16px/1.5 system-ui;${wears(get) && '\n  ' + wears(get)}
}`
const winter = [['aurora', 'Green northern lights over a forest', 'Northern lights', 'Three nights by the fjord.'], ['cabin', 'A lit cabin in the mountains at night', 'Cabin weekend', 'Two quiet evenings in the mountains.'], ['milky-way', 'The Milky Way over desert rocks', 'Desert stars', 'Four nights without a street lamp.'], ['ice-cave', 'Blue walls of an ice cave', 'Blue ice', 'A day walk under the glacier.'], ['balloons', 'Hot air balloons at sunrise', 'First balloon', 'Up before the sun, down for breakfast.']]
const tripCard = (i, extra = '') => { const [photo, alt, title, text] = winter[i]; return [`<rdev-card${extra}>`, '  ' + image(photo, alt), '  <div>', `    <h3><a href="#${photo}">${title}</a></h3>`, `    <p>${text}</p>`, '  </div>', '</rdev-card>'] }
const offer = ([photo, alt, label, title, text, initials, name, month]) => [image(photo, alt), '<div>', '  ' + label, `  <h3><a href="#${photo}">${title}</a></h3>`, `  <p>${text}</p>`, '  <footer>', `    <rdev-avatar><span role="img" aria-label="${name}">${initials}</span></rdev-avatar>`, `    <span>${month}</span>`, '  </footer>', '</div>']

// One form field on the dark background of the preview. The native control and its label stay yours.
const field = (extra = '') => `.field {
  display: grid;
  grid-template-columns: minmax(0, 300px);
  place-content: center;
  gap: 10px;
  min-width: 0;
  min-height: 240px;
  margin: 0;
  padding: 24px;
  border: 0;
  background: #101a2e;
  color: #e5ebf5;
  font: 15px system-ui;${extra}
}`
const box = `
  input { box-sizing: border-box; width: 100%; padding: .8em 1em; border: 1px solid #455571; border-radius: 5px; background: #101827; color: inherit; font: inherit; }`
const control = (key, get, extra, wrap = '<form class="field">') => {
  const [before, children, after] = fieldParts(key, {get})
  return {css:field(extra), wrap, before:before.split('\n').filter(line => line !== '<label>'), children, after:after ? [after.replace('</label>', '')] : []}
}

export const examples = {
  toss(get) {
    const typed = get('words').split(',').filter(text => text.trim())
    const preset = panels.toss.presets.some(({values}) => values.words === get('words'))
    // The preset lists are long. Four words show every pill color.
    const words = preset ? typed.slice(0, 4) : typed
    const shape = shapes[get('shape')]
    const names = ['main', 'second', 'third', 'fourth']
    return {
      css:`rdev-toss {
  height: 420px;
  border-radius: 32px;
  background: ${get('--toss-field')};
  font: 800 28px/1 system-ui;
}
.pill {
  padding: .55em .9em;
  border: 0;
  border-radius: 99em;
  font: inherit;
${names.map((name, i) => `  &.${name} { background: ${get('--pill-' + (i + 1))}; color: ${ink(get('--pill-' + (i + 1)))}; }`).join('\n')}
  &.headline { background: #321827; color: #fff1c8; font-size: 2em; }
${shape ? '  svg { display: block; width: 1.2em; height: 1.2em; }\n' : ''}}`,
      children:[
        '<!-- data-fixed keeps an item in the middle. The others fall and can be thrown. -->',
        `<strong data-fixed class="pill headline">${word(get('headline'))}</strong>`,
        ...words.map((text, i) => `<button type="button" class="pill ${names[i % 4]}">${word(text)}</button>`),
        ...(shape ? [`<span class="pill main" aria-hidden="true"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4">${shape}</svg></span>`] : [])
      ]
    }
  },
  toast:() => ({
    css:`rdev-toast { font-family: system-ui; }
.save {
  padding: 12px 20px;
  border: 0;
  border-radius: 99px;
  background: #e2dcff;
  color: #1b1638;
  font: 600 16px system-ui;
  cursor: pointer;
}`,
    before:['<button type="button" class="save" @click="save">Save settings</button>'],
    children:['<!-- Notices appear in the corner of the page. Screen readers hear them from this region. -->',
      '<div role="status" aria-live="polite" aria-atomic="false" aria-relevant="additions"></div>'],
    script:['function save() {', '  // Text, then an optional button and what it does.',
      "  element.show('Settings saved', 'Undo', () => element.show('Save undone'))", '}']
  }),
  pile:() => ({
    css:`rdev-pile {
  max-width: 640px;
  margin-inline: auto;
  padding-bottom: 60vh; /* room to scroll */
}
.card {
  box-sizing: border-box;
  min-height: 320px;
  padding: 32px;
  border-radius: 24px;
  font: 18px/1.5 system-ui;
  &:not(:last-child) { margin-bottom: 24px; }
  &.pine { background: #0f3a35; color: #fff; }
  &.orange { background: #ff5630; color: #2a0a02; }
  &.sky { background: #b9d4f2; color: #0c2340; }
  h2 { margin: 0 0 8px; font-size: 40px; line-height: 1.1; }
}`,
    children:['<!-- Scroll the page: each card stops at the top and the next one lands on it. -->',
      '<article class="card pine"><h2>Sleep in</h2><p>Breakfast stays on the table until ten.</p></article>',
      '<article class="card orange"><h2>Walk out</h2><p>Two or three hours on foot with a local guide.</p></article>',
      '<article class="card sky"><h2>Look up</h2><p>We drive until the last street lamp is gone.</p></article>']
  }),
  contour:get => ({
    css:`rdev-contour {
  display: grid;
  align-items: center;
  min-height: 420px;
  padding: 40px;
  background: ${get('--ground')};
  color: ${ink(get('--ground'), '#183d31')};
  h2 {
    max-width: 9ch;
    margin: 0;
    font: 600 clamp(2.5rem, 1rem + 6vw, 4.25rem)/1 system-ui;
    letter-spacing: -.04em;
  }
}`,
    children:[`<h2>${word(get('headline'))}</h2>`]
  }),
  roam(get) {
    const set = sets[get('photos')]
    return {
      css:`.archive { font: italic 30px Georgia, serif; }
rdev-roam {
  background: #101112;
  color: #fff;
  font: 16px ui-monospace, monospace;
  &[data-live] { height: 560px; }
  a { display: flex; flex-direction: column; gap: 8px; color: inherit; text-decoration: none; }
  img { flex: 1; width: 100%; min-height: 0; object-fit: cover; }
}`,
      before:[`<h2 class="archive">${word(get('title'))}</h2>`],
      host:'tabindex="0" role="region" aria-label="Photo archive. Drag or use arrow keys."',
      children:['<!-- One link per photo. Add as many as you like. -->',
        ...(set ? set.map(name => [name, photos[name]]) : archive).map(([name, label]) => `<a href="/photos/${name}.webp">${image(name, '')}${label}</a>`)]
    }
  },
  glimpse(get) {
    const names = get('places').split(',').filter(text => text.trim())
    return {
      css:`.expedition { color: #943619; font: bold 36px Georgia, serif; }
rdev-glimpse {
  padding: 8px 24px;
  background: #f6f2e7;
  color: #29271e;
  a {
    display: flex;
    align-items: center;
    gap: 16px;
    min-height: 64px;
    border-bottom: 1px solid #a6a396;
    color: inherit;
    font: 16px ui-monospace, monospace;
    text-decoration: none;
  }
  strong { flex: 1; font: clamp(24px, 5vw, 44px)/1 Georgia, serif; }
}`,
      before:[`<h2 class="expedition">${word(get('title'))}</h2>`],
      children:['<!-- The photo in each link appears next to the pointer. -->',
        ...names.slice(0, 8).map((name, i) => `<a href="/photos/${places[i][0]}.webp">${image(places[i][0], '')}<strong>${word(name)}</strong>${places[i][1]}</a>`)]
    }
  },
  peek:get => ({
    css:`rdev-peek {
  color: #fff8e9;
  > div { position: relative; display: grid; align-items: center; min-height: 480px; background: #0006; }
  img { position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%; object-fit: cover; }
  h2 { margin: 0 5%; font: clamp(56px, 10vw, 120px)/.9 Georgia, serif; letter-spacing: -.06em; }
}`,
    children:['<!-- First the visible side, then the one you reveal. -->',
      `<div>${image(get('day'))}<h2>${twoLines(get('day-text'))}</h2></div>`,
      `<div>${image(get('night'))}<h2>${twoLines(get('night-text'))}</h2></div>`]
  }),
  trail:get => ({
    css:`rdev-trail {
  place-items: center;
  min-height: 520px;
  background: #ff602a;
  color: #181307;
  h2 { margin: 0; font: 900 clamp(64px, 17vw, 220px)/.95 Arial, sans-serif; letter-spacing: -.09em; text-align: center; }
}`,
    host:'tabindex="0" aria-label="Festival photographs"',
    children:['<!-- These photos follow the pointer. Place them before the text. -->',
      ...sets[get('photos')].map(name => image(name, '')), `<h2>${word(get('title'))}</h2>`]
  }),
  pointer:get => ({
    css:`rdev-pointer {
  padding: 24px;
  background: #101010;
  color: #faf7ee;
  font: 18px system-ui;
  h2 { margin: 0 0 24px; font: 500 clamp(56px, 16vw, 200px)/1 system-ui; letter-spacing: -.07em; text-align: center; }
  .films { display: grid; grid-template-columns: 1.4fr 1fr; gap: 20px; }
  .films > * { min-width: 0; }
  a { color: inherit; text-decoration: none; }
  img { display: block; width: 100%; height: 220px; margin-bottom: 8px; object-fit: cover; }
  .strip { gap: 12px; }
  .strip img { width: 80%; }
}`,
    children:[`<h2>${word(get('name'))}</h2>`, '<div class="films">',
      '  <!-- The pointer shows the word from data-pointer. -->',
      ...[['eruption', 'Where the Earth Opens'], ['wave', 'Undertow']].map(([name, title]) => `  <a href="/photos/${name}.webp" data-pointer="${word(get('cursor')).replaceAll('"', '&quot;')}">${image(name)}${title}</a>`),
      `  <a href="/photos/aurora.webp" data-pointer="Play">${image('aurora')}After Dark</a>`,
      '  <!-- "Drag" makes a row that people can pull sideways. -->',
      '  <div class="strip" data-pointer="Drag" tabindex="0" role="region" aria-label="Location stills">',
      ...['ice-cave', 'balloons', 'cabin'].map(name => '    ' + image(name)), '  </div>', '</div>']
  }),
  arc:() => ({
    css:`rdev-arc {
  padding-block: 24px;
  background: #143a32;
  color: #fff;
  font: 600 16px system-ui;
  figure {
    width: min(240px, 60vw);
    aspect-ratio: 4 / 5;
    margin: 0;
    border: 3px solid #eef3fb;
    border-radius: 16px;
    overflow: hidden;
  }
  img { width: 100%; height: 100%; object-fit: cover; }
  figcaption { position: absolute; inset: auto 0 0; padding: 40px 14px 14px; background: linear-gradient(transparent, #000b); }
}`,
    children:[['balloons', 'Cappadocia'], ['cabin-2x', 'Lapland'], ['eruption', 'Iceland'], ['tiger', 'Bengal'], ['lorikeet', 'Queensland'], ['jellyfish', 'Okinawa']]
      .map(([name, place]) => `<figure>${image(name)}<figcaption>${place}</figcaption></figure>`)
  }),
  bento:() => ({
    css:`rdev-bento {
  padding: 24px;
  background: #f0f3db;
  color: #183d2d;
  font: 16px/1.5 system-ui;
  /* Three wide tiles fill two rows while everything is closed. */
  &:not(:has([grown])) article:is(:first-child, :nth-child(4), :last-child) { --bento-span: 2; }
  article { border-radius: 28px; background: #fffaf0; }
  article:nth-child(2) { background: #ffcb78; }
  article:nth-child(4) { background: #c9b8ff; }
  img { display: block; width: 100%; height: 180px; object-fit: cover; }
  button { width: 100%; padding: 0 0 24px; border: 0; background: none; color: inherit; font: inherit; text-align: left; }
  strong { display: block; margin-top: 12px; font-size: 30px; line-height: 1.2; }
  :is(strong, span) { padding-inline: 24px; }
  p { margin: 0; padding: 0 24px 24px; }
}`,
    children:['<!-- The button opens the tile. Its details come right after it. -->',
      ...[['tiger', 'Ravi', 'Bengal tiger', 'His striped coat helps him disappear into tall grass.'],
        ['fox', 'Fern', 'Red fox', 'Her ears pick up the movement of mice under snow.'],
        ['lorikeet', 'Pip', 'Rainbow lorikeet', 'He collects nectar with the brush at the tip of his tongue.'],
        ['sun-parrot', 'Mango', 'Sun conure', 'Wild conures call to stay together in flight.'],
        ['jellyfish', 'The drift', 'Moon jellies', 'A group of jellyfish is called a bloom.']]
        .map(([photo, name, kind, text]) => `<article><button type="button">${image(photo, '')}<strong>${name}</strong><span>${kind}</span></button><p>${text}</p></article>`)]
  }),
  chapters:() => ({
    css:`rdev-chapters {
  background: #10141e;
  color: #eff3ff;
  font: 19px/1.7 system-ui;
  article { padding: 24px 6vw; }
  time { color: #f8b878; font-size: clamp(56px, 8vw, 120px); line-height: 1; letter-spacing: -.06em; }
  h2 { margin: 24px 0 8px; font-size: clamp(26px, 3vw, 44px); line-height: 1.2; }
  p { margin: 0; }
}`,
    children:['<!-- Scroll the page. Each photo wipes over the previous one next to its text. -->',
      ...[['night-seat', 'Sleeper train seat', '21:00', 'The platform slips away', 'Our reflections follow us past the last lit windows of Vienna.'],
        ['night-cabin', 'Sleeper train cabin', '02:00', 'Somewhere in the Alps', 'The silence wakes me. We have stopped beside a wall of stone.'],
        ['night-bunk', 'Sleeper train bunk', '07:00', 'Breakfast on the lagoon', 'I pull up the blind. Water on both sides, then the first roofs of Venice.']]
        .map(([photo, alt, time, title, text]) => `<article>${image(photo, alt)}<time>${time}</time><h2>${title}</h2><p>${text}</p></article>`)]
  }),
  reveal:() => ({
    css:`.intro {
  display: grid;
  place-content: center;
  min-height: 100vh;
  background: #0f3a35 url(/photos/aurora.webp) center / cover;
  color: #fff;
  font: 600 clamp(36px, 8vw, 88px)/1 system-ui;
}
rdev-reveal {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 32px;
  padding: 6%;
  background: #0f3a35;
  color: #fff;
  font: 18px/1.4 system-ui;
  img { display: block; width: 100%; height: 260px; border-radius: 18px; object-fit: cover; }
  h3 { margin: 12px 0 0; font-size: 28px; line-height: 1.2; }
}`,
    before:['<div class="intro">Where we go next</div>'],
    children:['<!-- Scroll down: the items arrive one after another. -->',
      ...[['cabin-2x', 'Cabin nights', '5 days'], ['ice-cave', 'Under the glacier', '4 days'], ['milky-way', 'Desert, no moon', '6 days'], ['volcano', 'First light', '7 days']]
        .map(([photo, title, days]) => `<article>${image(photo)}<h3>${title}</h3>${days}</article>`)]
  }),
  sideways:() => ({
    css:`rdev-sideways {
  background: #f5f2e9;
  color: #292620;
  font: 16px/1.4 system-ui;
  figure { display: flex; align-items: end; gap: 18px; margin: 0 4vw; }
  img { width: min(48vw, 760px); height: 66vh; object-fit: cover; }
  figure:nth-child(even) img { width: 30vw; height: 52vh; }
  figcaption { width: 140px; }
  em { display: block; font: italic 30px/1 Georgia, serif; }
  @media (max-width: 799px) {
    figure { display: block; width: 82vw; }
    figure:nth-child(n) img { width: 100%; height: 50vh; }
  }
}`,
    children:['<!-- Scroll down the page and the photos move sideways. -->',
      ...[['volcano', 'The crater', 'Iceland'], ['eruption', 'New rock', 'Iceland'], ['ice-cave', 'Blue vault', 'Iceland'], ['wave', 'Breakwater', 'North Atlantic'], ['milky-way', 'Deep field', 'Northern sky']]
        .map(([photo, title, place]) => `<figure>${image(photo, title)}<figcaption><em>${title}</em>${place}</figcaption></figure>`)]
  }),
  ticker:get => ({
    css:`rdev-ticker {
  padding-block: 12px;
  background: #143a32;
  color: #daff96;
  font: 500 clamp(40px, 9vw, 96px)/1.1 system-ui;
  img { width: 240px; height: 200px; border-radius: 12px; object-fit: cover; }
}`,
    children:get('words').split(',').filter(text => text.trim()).map(text => `<span>${word(text)}</span>`),
    after:['', '<!-- Photos work too. A negative speed moves them to the right. -->', '<rdev-ticker speed="-30">',
      ...['fox', 'lorikeet', 'wave', 'tiger', 'jellyfish'].map(name => '  ' + image(name)), '</rdev-ticker>']
  }),
  split:() => ({
    css:`rdev-split {
  height: 520px;
  border-radius: 24px;
  font: 16px system-ui;
  .eye { filter: saturate(.28) brightness(.62) contrast(.92); }
  figcaption { position: absolute; bottom: 24px; left: 24px; padding: 8px 14px; border-radius: 99px; background: #031413bb; color: #fff; }
  figure:nth-child(2) figcaption { left: auto; right: 24px; }
}`,
    children:['<!-- The first one is on the left of the line, the second one on the right. -->',
      '<figure><img class="eye" src="/photos/aurora.webp" alt="Northern lights as the eye sees them, pale and gray"><figcaption>Your eye</figcaption></figure>',
      '<figure><img src="/photos/aurora.webp" alt="The same lights in a photo, green and purple"><figcaption>Camera</figcaption></figure>']
  }),
  badge:() => ({
    css:`rdev-badge {
  padding-bottom: 48px;
  background: #ff865d;
}
.pass {
  box-sizing: border-box;
  width: 240px;
  min-height: 300px;
  padding: 20px;
  background: #fcf9eb;
  color: #171634;
  font: 15px/1.3 system-ui;
  img { display: block; width: 100%; height: 140px; margin: 14px 0; border-radius: 6px; object-fit: cover; }
  strong { display: block; font-size: 32px; line-height: 1.1; }
}`,
    children:[`<div class="pass">SPEAKER / 04${image('fox')}<strong>Marta Lis</strong>Wildlife photographer</div>`,
      '<!-- The other side. A click or Enter turns the card. -->',
      '<div class="pass" slot="back">FRIDAY / ROOM 02<strong>Light at dawn</strong>How to photograph wildlife</div>']
  }),
  canopy:() => ({
    css:`rdev-canopy {
  font: 16px system-ui;
  a { color: inherit; text-decoration: none; }
  b { font-size: 24px; }
  .plan { padding: 14px 20px; border-radius: 99px; background: #ff5630; color: #260b04; font-weight: 600; }
}
.view {
  display: grid;
  place-content: center;
  min-height: 100vh;
  background: #0f3a35 url(/photos/aurora.webp) center / cover;
  color: #fff;
  font: 600 clamp(36px, 8vw, 88px)/1 system-ui;
  &.cabin { background-image: url(/photos/cabin-2x.webp); }
}`,
    children:['<!-- The bar hides when you scroll down and floats back when you scroll up. -->',
      '<header>', '  <b>Norda</b>', '  <nav><a href="#trips">Trips</a><a href="#days">How it works</a><a href="#faq">Questions</a></nav>', '  <a class="plan" href="#plan">Plan a trip</a>', '</header>'],
    after:['<section class="view">Stay up for the sky.</section>', '<section class="view cabin" id="trips">Where we go next</section>', '<section class="view" id="days">A day with us</section>']
  }),
  expand(get) {
    const [first, ...rest] = get('headline').trim().split(/\s+/)
    return {
      css:`rdev-expand {
  background: #fce5cc;
  color: #662810;
  font: 20px/1.4 system-ui;
  h1, h2 { margin: 0; font: italic 14vw/1 Georgia, serif; letter-spacing: -.06em; }
  article {
    box-sizing: border-box;
    align-self: end;
    width: 100%;
    padding: 96px 6vw 64px;
    background: linear-gradient(transparent, #000a 40%);
    color: #fff;
  }
  h2 { margin-bottom: 16px; font-size: clamp(36px, 5vw, 72px); }
}`,
      children:['<!-- Scroll down: the photo grows from a small card to the full window. -->', '<div>',
        `  <h1><span>${word(first)}</span> <span>${word(rest.join(' '))}</span></h1>`, `  ${image('balloons', 'Hot air balloons in flight')}`,
        `  <article><h2>${word(get('caption'))}</h2>Sunrise balloon flights over Cappadocia</article>`, '</div>']
    }
  },
  curtain:() => ({
    css:`rdev-curtain {
  background: #181616;
  font: 20px/1.4 system-ui;
  main {
    box-sizing: border-box;
    min-height: 120vh;
    padding: 8vw 5vw;
    border-radius: 0 0 48px 48px;
    background: #ff9582; /* the cover has to be solid */
    color: #181616;
  }
  h1 { margin: 0 0 12vh; font-size: 12vw; line-height: .9; letter-spacing: -.07em; }
  footer {
    display: grid;
    align-content: space-between;
    box-sizing: border-box;
    min-height: 80vh;
    padding: 5vw;
    color: #fff4db;
  }
  footer strong { font-size: 20vw; line-height: 1; letter-spacing: -.07em; }
  footer a { color: inherit; }
}`,
    children:['<main><h1>Have a project<br>in mind?</h1><p>Tell us what you’re making and when it needs to launch.</p></main>',
      '<!-- Scroll to the end: the cover lifts and shows this part. -->',
      '<footer><strong>Formline</strong><p>Independent design studio, Manchester<br><a href="mailto:work@formline.example">Email us</a></p></footer>']
  }),
  wake:() => ({
    css:`rdev-wake { display: block; height: 420px; }`,
    host:'tabindex="0" role="group" aria-label="Press Enter to make a ripple"',
    children:[
      '<!-- The water reads the pixels of the photo. A photo from another address needs crossorigin. -->',
      image('wave', 'A breaking ocean wave').replace('<img', '<img crossorigin="anonymous"')
    ]
  }),
  drift:() => ({
    css:`.trip {
  display: block;
  max-width: 420px;
  color: inherit;
  font: 16px system-ui;
  text-decoration: none;
  strong { font-size: 32px; }
}
rdev-drift { aspect-ratio: 6 / 5; margin-bottom: 14px; border-radius: 24px; }`,
    before:['<!-- Inside a link the photo reacts to the whole link. -->'],
    wrap:'<a class="trip" href="#cabin">',
    children:[image('cabin-2x', 'Cabin under the northern lights')],
    after:['<strong>Cabin nights</strong> 5 days']
  }),
  bevel:single('bevel', 440, 12),
  press:single('press', 440, 12),
  raster:single('raster', 420, 0),
  diorama:single('diorama', 390, 0),
  slats:single('slats', 400, 0),
  prism:single('prism', 420, 8),
  halftone:get => ({
    css:framed(`rdev-halftone { width: min(100%, 440px); border-radius: 12px; }${get('material') === 'text' ? '\n.ink-print { display: block; padding: .6em; background: #f2e9d5; color: #242124; font: 900 clamp(3rem, 10vw, 6rem)/1 system-ui; }' : ''}`, get),
    wrap:frame, children:scene('halftone', get)
  }),
  fragment:get => ({
    css:framed(`rdev-fragment { width: min(60%, 264px); margin: 48px; }`, get),
    wrap:frame, children:scene('fragment', get)
  }),
  'card-fan':get => ({
    css:framed(`rdev-card-fan {
  width: 100%;
  rdev-holo { width: 100%; border-radius: 12px; box-shadow: 0 16px 34px -12px #01030acc; }
  img { aspect-ratio: 5 / 7; object-fit: cover; }
}`, get),
    uses:['holo'], wrap:frame, children:scene('card-fan', get)
  }),
  lenticular:pair('lenticular'),
  aperture:pair('aperture'),
  peel:pair('peel'),
  seam:get => ({
    css:`rdev-seam {
  max-width: 860px;
  padding: 48px 24px;
  background: #101a2e;
  img { width: 100%; height: clamp(156px, 24vw, 300px); border-radius: 3px; object-fit: cover; }
}`,
    children:scene('seam', get)
  }),
  holo:get => ({
    css:framed(`rdev-holo { width: min(100%, 290px); border-radius: 4.6% / 3.3%; }
/* The card is ordinary HTML. A single photo works too. */
.collectible {
  container-type: inline-size;
  position: relative;
  aspect-ratio: 5 / 7;
  background: linear-gradient(150deg, #f0d79a, #a8793c, #f3dda6, #8c6230);
  color: #f1ecd9;
  font-family: system-ui;
  &::before { content: ''; position: absolute; inset: 3.4cqi; background: linear-gradient(160deg, #1f4a3d, #0d211c); }
  > * { position: absolute; inset-inline: 7.5cqi; display: flex; justify-content: space-between; align-items: center; }
  svg { width: 1em; fill: #e6cb8b; }
  img { top: 18cqi; width: 85cqi; height: 78cqi; object-fit: cover; }
  p { top: 108cqi; margin: 0; font-size: 5cqi; }
}
.collectible-name { top: 5cqi; font-size: 8cqi; path { fill: #12352a; } }
.collectible-kind { top: 99cqi; font-size: 4.5cqi; }
.collectible-foot { bottom: 6cqi; font-size: 4cqi; }`, get),
    wrap:frame, children:scene('holo', get)
  }),
  orbit:get => ({
    css:framed(`rdev-orbit {
  width: min(100%, 340px);
  box-sizing: border-box;
  padding: 36px;
  border-radius: 26px;
  background: #15172a;
  color: white;
  font: 16px/1.5 system-ui;
  text-align: center;
  h3 { margin: 12px 0; font-size: 48px; line-height: 1; }
  button { width: 100%; padding: 14px; border: 0; border-radius: 99px; background: #323255; color: white; font: inherit; }
}`, get),
    wrap:frame,
    children:['<small>STUDIO / PRO PLAN</small>', '<h3>$49</h3>', 'per month', '<p>Unlimited projects<br>Priority support</p>', '<button type="button">Choose Pro</button>']
  }),
  stack:get => ({
    css:framed(`rdev-stack {
  width: 180px;
  aspect-ratio: 4 / 5;
  img { border-radius: 8%; object-fit: cover; }
}`, get),
    wrap:frame, children:['balloons', 'jellyfish', 'eruption', 'lorikeet', 'cabin-2x'].map(name => image(name))
  }),
  glow(get) {
    const colors = get('each') === 'false' ? '' : '\n' + glowCards.map(([,,, color], i) => `  &:nth-child(${i + 1}) { --glow-color: ${color}; }`).join('\n')
    return {
      css:framed(`rdev-glow {
  width: min(100%, 700px);
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 14px;
}
.glow-card {
  grid-column: span 3;
  padding: 22px;
  border: 1px solid #2a3855;
  border-radius: 16px;
  background: #131d31;
  color: #eef3fb;
  font: 14px/1.5 system-ui;
  &:is(:nth-child(2), :nth-child(3)) { grid-column: span 2; }${colors}
  svg { width: 24px; height: 24px; fill: none; stroke: var(--glow-color, #ff7a4d); stroke-width: 1.6; }
  h3 { margin: 14px 0 6px; }
  p { margin: 0; color: #b4c1d8; }
  @media (max-width: 540px) { &:nth-child(n) { grid-column: 1 / -1; } }
}`, get),
      wrap:frame,
      children:glowCards.flatMap(([name], i) => [
        '<article class="glow-card">',
        '  ' + icon(name).replace(/<svg[^>]*>/, '<svg viewBox="0 0 24 24" aria-hidden="true">'),
        `  <h3>${word(get('title' + i))}</h3>`, `  <p>${word(get('body' + i))}</p>`, '</article>'
      ])
    }
  },
  rotor:get => ({
    css:`.pitch {
  margin: 0;
  padding: 80px 24px;
  background: #f6f1e7;
  color: #241e32;
  font: 700 clamp(32px, 7vw, 72px)/1.4 system-ui;
  letter-spacing: -.04em;
}`,
    wrap:'<h2 class="pitch">', before:['We build sites that<br>'],
    children:get('words').split(',').filter(text => text.trim()).map(text => `<span>${word(text)}</span>`)
  }),
  swell:get => ({
    css:`/* The letters change their weight, so the font has to be a variable one. */
.essay {
  margin: 0;
  padding: 80px 24px;
  background: #c9583c radial-gradient(#ee6c48, #a94a34);
  color: #261316;
  font: 350 clamp(56px, 14vw, 140px)/1 system-ui;
  letter-spacing: -.04em;
  text-align: center;
}
rdev-swell { max-width: 5em; }`,
    wrap:'<h2 class="essay">', children:[word(get('headline'))]
  }),
  assemble:get => ({
    css:onDark('700 clamp(40px, 8vw, 80px)/1.1 system-ui', '\nrdev-assemble { max-width: 11ch; text-align: left; }'),
    wrap:headline, children:[word(get('headline'))]
  }),
  cipher:get => ({
    css:onDark('700 clamp(40px, 8vw, 80px)/1.1 system-ui'),
    wrap:headline, children:[word(get('headline'))]
  }),
  counter(get) {
    const decimals = Number(get('decimals'))
    const number = Number(get('value') || 24860)
    const text = Number.isFinite(number) ? number.toLocaleString(get('locale') || 'en', {minimumFractionDigits:decimals, maximumFractionDigits:decimals}) : '0'
    return {
      css:onDark('700 clamp(48px, 10vw, 96px)/1.1 system-ui'),
      wrap:'<p class="headline">', children:[escapeField(get('prefix') + text + get('suffix'))]
    }
  },
  ripple:get => ({
    css:onDark('italic 540 clamp(56px, 11vw, 112px)/1.2 Georgia, serif', `\nrdev-ripple { color: ${get('ink')}; }`),
    wrap:headline, children:[word(get('headline'))]
  }),
  echo:get => ({
    css:onDark('700 clamp(56px, 11vw, 112px)/1.2 Georgia, serif', `\nrdev-echo { color: ${get('ink')}; }`),
    wrap:headline, children:[word(get('headline'))]
  }),
  spotlight:get => ({
    css:onDark('italic 500 clamp(56px, 11vw, 112px)/1 Georgia, serif', '\nrdev-spotlight { padding: 12px; text-align: left; }'),
    wrap:headline, children:[word(get('headline')) + '<br>', word(get('second'))]
  }),
  squish:() => ({
    css:`rdev-squish {
  display: grid;
  align-content: center;
  justify-items: start;
  gap: 20px;
  min-height: 480px;
  padding: 24px 5vw;
  color: #171739;
  font: 600 20px system-ui;
  h2 { margin: 0; font-size: clamp(48px, 9vw, 96px); line-height: .9; letter-spacing: -.07em; }
  p { margin: 0; }
  a { padding: 16px 24px; border-radius: 99px; background: #171739; color: white; text-decoration: none; }
}`,
    children:[
      '<!-- The drops keep away from everything with data-squish-avoid. -->',
      '<h2 data-squish-avoid>Go on,<br>squish it.</h2>',
      '<p data-squish-avoid>Mess-free sensory play kits for toddlers.</p>',
      '<a data-squish-avoid href="#recipe">Build a bag</a>'
    ]
  }),
  fluid:get => ({
    css:`rdev-fluid {
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 28px;
  min-height: 480px;
  padding: 24px;
  color: white;
  font: 16px system-ui;
  text-align: center;
  h2 { margin: 0; font-size: clamp(56px, 15vw, 150px); font-weight: 850; line-height: .85; letter-spacing: -.07em; }
  button { padding: 14px 24px; border: 0; border-radius: 99px; background: #eaff68; color: #1b1730; font: 600 16px system-ui; }
}`,
    children:['<small>GDAŃSK • 18–20 VII 2027</small>', `<h2>${twoLines(get('headline'))}</h2>`, '<button type="button">View lineup</button>']
  }),
  beams:get => ({
    css:`rdev-beams {
  display: grid;
  align-content: end;
  min-height: 480px;
  box-sizing: border-box;
  padding: 24px 5vw 40px;
  color: white;
  font: 18px/1.5 system-ui;
  h2 { margin: 8px 0; font-size: clamp(40px, 8vw, 80px); line-height: 1.1; letter-spacing: -.04em; }
  p { max-width: 45ch; margin: 0; color: #e1ebff; }
}`,
    children:['<small>SONO / LAUNCH 09.04</small>', `<h2>${word(get('headline'))}</h2>`, '<p>Meet S2 headphones with active noise cancellation and 60 hours of battery life.</p>']
  }),
  warp:get => ({
    css:`rdev-warp {
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 24px;
  min-height: 480px;
  padding: 24px;
  background: radial-gradient(ellipse, #29215d, #08091c 68%);
  color: white;
  font: 16px system-ui;
  text-align: center;
  h2 { margin: 0; font-size: clamp(40px, 8vw, 72px); line-height: 1; letter-spacing: -.04em; }
  button { padding: 14px 24px; border: 0; border-radius: 99px; background: #ded6ff; color: #1b1730; font: inherit; }
}`,
    children:['<small>LIVE STREAM / 21:00</small>', `<h2>${word(get('headline'))}</h2>`, '<button type="button">Set reminder</button>']
  }),
  dots:get => backdrop('dots', get),
  aurora:get => backdrop('aurora', get),
  flow:get => backdrop('flow', get),
  tug:() => ({
    css:`.contact {
  padding: 48px 5vw;
  background: #e5e5dc;
  color: #253829;
  h2 { margin: 0 0 32px; font: 400 clamp(48px, 10vw, 96px)/.95 Georgia, serif; letter-spacing: -.07em; }
  a { width: 58px; aspect-ratio: 1; border-radius: 50%; color: inherit; }
  svg { width: 24px; fill: none; stroke: currentColor; }
}`,
    wrap:'<section class="contact">', before:['<h2>Talk to<br>our studio</h2>'],
    children:['<a href="mailto:office@bayform.example" aria-label="Email the office">', '  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5h20v14H2zM2 5l10 9L22 5" /></svg>', '</a>']
  }),
  roll:get => ({
    ...beside(get('photo'), {...paper, button:pill('#c2410c')}, 'Breakwater', 'Archival pigment print · $85'),
    children:[`<button type="button">${word(get('text'))}</button>`]
  }),
  shine:() => ({
    ...beside('wave', {...paper, button:pill('linear-gradient(115deg, #241a14, #734727, #332214)', '#fff4d8')}, 'The gift<br>of art', 'Digital gift cards from $25'),
    children:['<button type="button">Gift card</button>']
  }),
  'press-button':get => ({
    ...beside(get('photo'), {...deep, button:'width: 88px; height: 88px; border: 0; border-radius: 50%; background: #e7ccff; color: #100d23; font: 600 16px system-ui;'}, ...player),
    children:[`<button type="button" aria-label="Skip ${word(get('text'))}">${word(get('text'))}</button>`]
  }),
  burst:() => ({
    ...beside('wave', {...paper, button:'display: flex; align-items: center; gap: 8px; padding: 14px 28px; border: 2px solid #c2410c; border-radius: 99px; background: white; color: #b2380c; font: 600 16px system-ui;', extra:'\n  ' + strokes(20)}, 'Breakwater', 'Limited edition · 30 × 40 cm'),
    children:['<!-- aria-pressed turns the button into a switch: saved or not saved. -->', '<button type="button" aria-pressed="false">', `  ${line('M12 21L3 12C-2 4 7 0 12 6C17 0 26 4 21 12Z')}`, '  Save', '</button>']
  }),
  hold:() => ({
    css:`.danger {
  max-width: 560px;
  padding: 24px;
  border: 1px solid #f1d1ce;
  border-radius: 18px;
  background: #fff6f5;
  color: #992f37;
  font: 16px/1.5 system-ui;
  h2 { margin: 0; font-size: 22px; }
  p { margin: 4px 0 18px; }
  button { ${pill('#992f37')} }
}`,
    wrap:'<section class="danger">', before:['<h2>Danger zone</h2>', '<p>Delete your profile and saved projects.</p>'],
    on:{confirm:'remove'}, script:['function remove() {', '  // Runs only after a full hold. Delete the profile here.', '}'],
    children:['<button type="button">Hold to delete</button>']
  }),
  submit:() => ({
    ...beside('wave', {...paper, button:pill('#c2410c')}, 'New print<br>alerts', 'Get an email when a new edition drops.'),
    on:{click:'send'},
    script:['async function send() {', '  // Put your own request here. The timer only stands in for it.', '  await new Promise(resolve => setTimeout(resolve, 1400))', '  element.done() // or element.fail() when it did not work', '}'],
    children:['<button type="submit">Subscribe</button>']
  }),
  segment:() => ({
    css:`.plan {
  max-width: 560px;
  padding: 24px;
  border-radius: 18px;
  background: linear-gradient(90deg, #091631, transparent), url(/photos/aurora.webp) center / cover #091631;
  color: white;
  font: 16px/1.5 system-ui;
  h2 { margin: 0; font-size: 22px; }
  p { margin: 4px 0 18px; }
  rdev-segment { color: #242150; }
  button { padding: 0 24px; border-radius: 99px; font: 600 16px system-ui; }
}`,
    wrap:'<section class="plan">', before:['<h2>Nimbus Pro</h2>', '<p>Save 20% with annual billing.</p>'],
    host:'role="group" aria-label="Billing"', on:{change:'choose'},
    script:['function choose(event) {', '  console.log(event.detail.value) // "month" or "year"', '}'],
    children:['<button type="button" value="month" aria-pressed="true">Monthly</button>', '<button type="button" value="year" aria-pressed="false">Yearly</button>']
  }),
  morph(get) {
    const icon = ['play', 'plus'].includes(get('icon')) ? get('icon') : 'menu'
    const menu = icon === 'menu'
    const [label, path] = {menu:['Menu', 'M4 6h16M4 12h16M4 18h16'], play:['Play', 'M5 3L21 12L5 21Z'], plus:['Add to list', 'M12 4v16M4 12h16']}[icon]
    return {
      ...beside('jellyfish', {...deep, button:`display: grid; place-items: center; width: 88px; height: 88px; border: 0; border-radius: 50%; background: #e7ccff; color: #100d23;`, extra:'\n  ' + strokes(28)}, ...player),
      children:['<!-- The icon inside shows until the script loads. -->', `<button type="button" aria-label="${label}" aria-${menu ? 'expanded' : 'pressed'}="false">`, `  ${line(path)}`, '</button>']
    }
  },
  trace:() => ({
    ...beside('jellyfish', {...deep, button:'padding: 14px 28px; border: 1px solid #ffffff66; border-radius: 99px; background: #ffffff12; color: white; font: 600 16px system-ui;'}, ...player),
    children:['<button type="button">Share</button>']
  }),
  transition:() => ({
    css:`/* Both pages need this line in their styles. */
@view-transition { navigation: auto; }
${desk(`
rdev-transition {
  width: 100%;
  figure { margin: 0; }
  img { display: block; width: 100%; aspect-ratio: 2; border-radius: 18px; object-fit: cover; }
  h2 { margin: 12px auto 0; font-size: 20px; }
}`)}`,
    wrap:'<main class="desk">',
    children:[`<figure>${image('volcano-morning')}</figure>`, '<h2>Fire line</h2>'],
    after:['<!-- Link to your second page, with its own rdev-transition, photo and h2. -->', '<a href="?">Open the story</a>']
  }),
  sidebar:() => ({
    css:`rdev-sidebar {
  background: #f3f5f9;
  color: #202e45;
  font: 15px/1.45 system-ui;
  main { padding: 32px 4vw; }
  h1 { margin: 0 0 24px; font-size: 34px; letter-spacing: -.04em; }
  ul { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; margin: 0; padding: 0; list-style: none; }
  li { padding: 16px; border-top: 4px solid #4267cf; border-radius: 10px; background: white; }
}`,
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
    css:`.space {
  padding: 40px 5vw;
  background: #a9a4ea linear-gradient(145deg, #859af5, #efc1dc);
  font: 16px system-ui;
}
rdev-bubble { justify-content: space-between; margin-bottom: 16px; }
rdev-bubble button { flex: auto; }
.space img { display: block; width: 100%; height: 260px; border-radius: 12px; object-fit: cover; }`,
    wrap:'<section class="space">', host:'role="navigation" aria-label="My space"', on:{change:'open'},
    script:['function open(event) {', '  console.log(event.detail.value) // for example "Albums"', '}'],
    children:['Home', 'Albums', 'Favorites', 'Recent', 'Archive'].map((name, i) => `<button type="button" aria-pressed="${!i}">${name}</button>`),
    after:[image('balloons')]
  }),
  dock:get => ({
    css:`.screen {
  display: grid;
  place-items: end center;
  min-height: 420px;
  padding: 24px;
  border-radius: 16px;
  background: linear-gradient(#0006, #0006), url(/photos/fox.webp) center / cover #1d1712;
}
rdev-dock { --dock-icon: white; }${get('colorful') ? `
/* One color per icon. */
rdev-dock {
${icons.map((_, i) => `  > :nth-child(${i + 1}) { --dock-item: ${colors[i]}; }`).join('\n')}
}` : ''}`,
    wrap:'<div class="screen">',
    children:icons.flatMap(icon => {
      const [, label] = icon.match(/aria-label="([^"]*)"/)
      const [, path] = icon.match(/ d="([^"]*)"/)
      return [`<button type="button" aria-label="${label}">`, `  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${path}" /></svg>`, '</button>']
    })
  }),
  tabs:() => ({
    css:desk('\nrdev-tabs { width: 100%; }'), wrap:'<div class="desk">',
    children:['<div aria-label="Studio">', '  <button type="button">Projects</button>', '  <button type="button">Clients</button>', '  <button type="button">Team</button>', '</div>', '<!-- One panel per button, in the same order. -->', '<p>Fire line, Low tide and Night train</p>', '<p>Atlas Journal, Elm Bakery</p>', '<p>Jane Doe, Sam Hill</p>']
  }),
  menu:() => ({
    css:desk(`\nrdev-menu {\n  > button { ${green} }\n  ${strokes(16)}\n}`), wrap:'<div class="desk">',
    children:['<button type="button">Actions</button>', '<div hidden>',
      `  <button type="button">${line('M7 17 17 7M8 7h9v9')} View details</button>`,
      `  <button type="button">${line('m12 4 2.5 5 5.5 1-4 4 1 5.5-5-2.5-5 2.5 1-5.5-4-4 5.5-1z')} Favorite</button>`,
      '  <hr>', `  <button type="button" data-danger>${line('M4 5h16v4H4zM6 9v10h12V9M10 13h4')} Archive</button>`, '</div>']
  }),
  drawer:() => ({
    css:desk(`\nrdev-drawer {\n  button { ${green} }\n  dialog img { display: block; width: 100%; aspect-ratio: 4 / 3; border-radius: 16px; object-fit: cover; }\n}`), wrap:'<div class="desk">',
    children:['<button type="button" data-open-drawer>Details</button>', '<dialog aria-labelledby="drawer-title">', `  ${image('volcano-morning')}`, '  <h2 id="drawer-title">Fire line</h2>', '  <p>Atlas Journal · 48 frames</p>', '  <button type="button" data-close>Close</button>', '</dialog>']
  }),
  dialog:() => ({
    css:desk(`\nrdev-dialog button { ${green} }`, true), wrap:'<div class="desk">', before:trip,
    children:['<button type="button" commandfor="info" command="show-modal">Details</button>', '<dialog id="info" aria-labelledby="info-title" closedby="any">', '  <h2 id="info-title">Export details</h2>', '  <p>24 photos · 86 MB</p>', '  <form method="dialog"><button autofocus data-close>Close</button></form>', '</dialog>']
  }),
  tooltip:() => ({
    css:desk(`\nrdev-tooltip button { ${green} }`, true), wrap:'<div class="desk">', before:trip,
    children:['<button type="button" aria-describedby="hint">Queue</button>', '<span id="hint" role="tooltip" hidden>Review the saved settings</span>']
  }),
  spill:() => ({
    css:`.sky {
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 28px;
  min-height: 360px;
  padding: 24px;
  background: #0f3a35;
  color: white;
  text-align: center;
  h2 { margin: 0; font: 600 clamp(36px, 7vw, 64px)/1 system-ui; letter-spacing: -.05em; }
  a { display: flex; align-items: center; gap: 12px; padding: 16px 22px; border-radius: 99px; background-color: #ff5630; color: #260b04; font: 600 16px system-ui; text-decoration: none; }
  svg { width: 20px; fill: none; stroke: currentColor; stroke-width: 2; }
}`,
    wrap:'<section class="sky">', before:['<h2>The next dark sky<br>is in January.</h2>'],
    children:[`<a href="#book">Save a place ${line('M4 12h16m-6-6 6 6-6 6')}</a>`]
  }),
  fold:() => ({
    css:`.questions {
  padding: 40px 5vw;
  background: #f6f1e6;
  color: #10211f;
  font: 16px/1.5 system-ui;
  h2 { margin: 0 0 20px; font-size: clamp(36px, 6vw, 56px); line-height: 1; letter-spacing: -.05em; }
  summary { padding: 14px 0; border-top: 1px solid #10211f44; font-size: 22px; }
  .answer { padding: 14px 16px; border-radius: 14px; background: #b9d4f2; }
}`,
    wrap:'<section class="questions">', before:['<h2>Good to know</h2>'],
    children:[['What if we see no lights?', 'It happens. You come back free the same winter.'], ['How cold does it get?', 'Between −5 and −25 °C. We lend you a down jacket, boots and mittens.'], ['Can I come alone?', 'Yes, about half of our guests do. You get your own room at no extra cost.']]
      .flatMap(([question, answer], i) => [`<details${i ? '' : ' open'}>`, `  <summary>${question}</summary>`, `  <div><div class="answer">${answer}</div></div>`, '</details>'])
  }),
  header:get => ({
    css:site(get) + '\n.page > section { padding: 56px 20px; }\n.page h1 { max-width: 12ch; margin: 0; font-size: 3rem; line-height: 1; }', wrap:'<div class="page">', uses:['button'],
    children:['<header>', `  <a href="/">${word(get('caption'))}</a>`, '  <nav aria-label="Main">', '    <a href="#trips" aria-current="page">Trips</a>', '    <a href="#dates">Dates</a>', '    <a href="#prices">Prices</a>', '    <a href="#questions">Questions</a>', '  </nav>', '  <rdev-button size="small"><button type="button">Book</button></rdev-button>', '</header>'],
    after:['<section>', '  <h1>Nights worth staying up for</h1>', '  <p>Small groups, warm boots and a sky without street lamps.</p>', '</section>']
  }),
  footer:get => ({
    css:site(get), wrap:'<div class="page">',
    children:['<footer>', '  <div>', `    <strong>${word(get('caption'))}</strong>`, `    <p>${word(get('body'))}</p>`, '  </div>', '  <nav aria-label="Trips">', '    <h2>Trips</h2>', '    <ul>', '      <li><a href="#aurora">Northern lights</a></li>', '      <li><a href="#cabin">Cabin weekend</a></li>', '      <li><a href="#stars">Desert stars</a></li>', '    </ul>', '  </nav>', '  <nav aria-label="Help">', '    <h2>Help</h2>', '    <ul>', '      <li><a href="#pack">What to pack</a></li>', '      <li><a href="#pay">Paying</a></li>', '      <li><a href="#contact">Contact</a></li>', '    </ul>', '  </nav>', '  <small><span>Storgata 12, Tromsø</span><a href="#privacy">Privacy</a></small>', '</footer>']
  }),
  grid:get => ({
    css:site(get, false) + '\n/* The photo of a wide card is as tall as the others. */\n.page [data-wide] { --card-photo: 2.76; }', wrap:'<div class="page">', uses:['card'],
    children:['<!-- data-wide takes two columns when there is room. -->', ...tripCard(0, ' data-wide'), ...tripCard(1), ...tripCard(2), ...tripCard(3, ' data-wide')]
  }),
  carousel:get => ({
    css:site(get) + '\n.page { padding: 20px; box-sizing: border-box; }', wrap:'<div class="page">', uses:['card'], host:'label="Winter trips"',
    children:['<ul>', ...[0, 1, 2, 3, 4].flatMap(i => ['  <li>', ...tripCard(i).map(line => '    ' + line), '  </li>']), '</ul>']
  }),
  table:get => ({
    css:site(get), wrap:'<div class="page">',
    children:['<table>', '  <caption>Winter trips</caption>', '  <thead>', '    <tr>', '      <th scope="col">Trip</th>', '      <th scope="col">Leaves</th>', '      <th scope="col" data-number>Places</th>', '      <th scope="col" data-number>Price</th>', '    </tr>', '  </thead>', '  <tbody>',
      '    <!-- data-value sorts a date by time, not by its letters. -->',
      ...[['Northern lights', '2027-02-12', 'February 12', 6, '€840'], ['Cabin weekend', '2027-03-05', 'March 5', 2, '€310'], ['Desert stars', '2027-04-09', 'April 9', 11, '€990'], ['Blue ice', '2027-01-22', 'January 22', 4, '€520']]
        .flatMap(([name, day, leaves, places, price]) => ['    <tr>', `      <th scope="row">${name}</th>`, `      <td data-value="${day}">${leaves}</td>`, `      <td data-number>${places}</td>`, `      <td data-number>${price}</td>`, '    </tr>']), '  </tbody>', '</table>']
  }),
  chart:get => ({
    css:card(get, wears(get)).replace('440px', '680px'), wrap:'<div class="trip">',
    children:['<table>', '  <caption>Nights sold</caption>', '  <thead>', '    <tr>', '      <th scope="col">Month</th>', '      <th scope="col">This winter</th>', '      <th scope="col">Last winter</th>', '    </tr>', '  </thead>', '  <tbody>',
      ...[['Oct', 58, 49], ['Nov', 96, 72], ['Dec', 141, 118], ['Jan', 163, 127], ['Feb', 187, 139], ['Mar', 122, 131]]
        .flatMap(([month, now, before]) => ['    <tr>', `      <th scope="row">${month}</th>`, `      <td>${now}</td>`, `      <td>${before}</td>`, '    </tr>']), '  </tbody>', '</table>']
  }),
  breadcrumbs:get => ({
    css:card(get, wears(get)).replace('440px', '680px'), wrap:'<div class="trip">',
    children:['<nav aria-label="Breadcrumbs">', '  <ol>', '    <li><a href="/">Nordlys</a></li>', '    <li><a href="#trips">Trips</a></li>', '    <li><a href="#norway">Norway</a></li>', '    <li><a href="#winter">Winter 2027</a></li>', '    <li><a href="#aurora" aria-current="page">Northern lights</a></li>', '  </ol>', '</nav>'],
    after:['<strong>Northern lights</strong>']
  }),
  pagination:get => ({
    css:card(get, wears(get)).replace('440px', '680px'), wrap:'<div class="trip">', on:{change:'turn'},
    script:['function turn(event) {', '  // Load this page of your list here.', "  console.log('Page ' + event.detail.page)", '}'],
    children:['<!-- Shown only until the script loads. -->', '<a href="?page=2">Next page</a>']
  }),
  skeleton:get => ({
    css:site(get, false) + `
.page rdev-skeleton {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));
  gap: 20px;
  margin-bottom: 20px;
}`, wrap:'<div class="page">', uses:['card', 'button'], host:'label="Loading trips"',
    script:['function load() {', "  // Set loading before you ask for data and remove it when it comes.", "  element.toggleAttribute('loading')", '}'],
    children:[...tripCard(0), ...tripCard(1), ...tripCard(2)],
    after:['<rdev-button><button type="button" class="load" @click="load">Loading or ready</button></rdev-button>']
  }),
  empty:get => ({
    css:site(get, false), wrap:'<div class="page">', uses:['button'],
    children:[`<h2>${word(get('caption'))}</h2>`, `<p>${word(get('body'))}</p>`, '<rdev-button><button type="button">See September</button></rdev-button>']
  }),
  button:get => ({
    css:row(get), wrap:'<div class="trip">', children:[`<button type="button">${word(get('caption'))}</button>`],
    after:['<rdev-button kind="quiet"><button type="button">Preview</button></rdev-button>', '<rdev-button kind="text"><a href="#later">Not now</a></rdev-button>', '<rdev-button kind="danger"><button type="button">Delete</button></rdev-button>',
      '<!-- An icon alone needs a name. -->', '<rdev-button kind="quiet" icon>', '  <button type="button" aria-label="Add">', '    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>', '  </button>', '</rdev-button>',
      '<!-- Set aria-busy while you save. -->', '<rdev-button><button type="button" aria-busy="true">Saving</button></rdev-button>', '<rdev-button><button type="button" disabled>Sold out</button></rdev-button>']
  }),
  field:get => ({
    css:card(get, wears(get)), wrap:'<form class="trip" @submit="send">',
    script:['function send(event) {', '  event.preventDefault()', '  // The browser stops here first if a field is wrong.', '  console.log(Object.fromEntries(new FormData(event.currentTarget)))', '}'],
    children:[`<label for="email">${word(get('caption'))}</label>`, '<input id="email" type="email" name="email" autocomplete="email" required>', `<p data-hint>${word(get('hint'))}</p>`, '<!-- Shows when the field is left with a mistake. -->', `<p data-error>${word(get('error'))}</p>`],
    after:['<rdev-field>', '  <label for="trip">Trip</label>', '  <select id="trip" name="trip">', '    <option value="aurora">Northern lights, February</option>', '    <option value="cabin">Cabin weekend, March</option>', '    <option value="stars">Desert stars, April</option>', '  </select>', '</rdev-field>',
      '<rdev-field>', '  <label for="note">Anything we should know?</label>', '  <textarea id="note" name="note" placeholder="Food, health, fear of the dark"></textarea>', '</rdev-field>',
      '<rdev-button><button type="submit">Book the trip</button></rdev-button>'], uses:['button']
  }),
  choice:get => ({
    css:card(get, wears(get)), wrap:'<form class="trip">',
    children:['<fieldset>', `  <legend>${word(get('caption'))}</legend>`, '  <label>', '    <input type="radio" name="camera" value="own" checked>', `    <span>${word(get('option0'))}</span>`, '    <small>Any camera with a manual mode</small>', '  </label>', '  <label>', '    <input type="radio" name="camera" value="rent">', `    <span>${word(get('option1'))}</span>`, '    <small>Full frame, tripod and two lenses</small>', '  </label>', '</fieldset>'],
    after:['<!-- Without card: plain checkboxes. -->', '<rdev-choice>', '  <label><input type="checkbox" name="boots" checked><span>Warm boots</span></label>', '  <label><input type="checkbox" name="lamp"><span>Headlamp</span></label>', '</rdev-choice>']
  }),
  card:get => ({
    css:`.trips {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: 18px;
  max-width: 760px;
  margin: 24px auto;
  font: 16px/1.45 system-ui;${wears(get) && '\n  ' + wears(get)}
}`, wrap:'<div class="trips">', uses:['label', 'avatar'],
    children:offer(['aurora', 'Green northern lights over a forest', '<rdev-label tone="good">6 places left</rdev-label>', word(get('caption')), word(get('body')), 'IM', 'Ida Moen', 'February']),
    after:['<rdev-card>', ...offer(['cabin', 'A lit cabin in the mountains at night', '<rdev-label>New</rdev-label>', 'Cabin weekend', 'Two quiet evenings in the mountains. A good first trip.', 'LB', 'Lena Bąk', 'March']).map(line => '  ' + line), '</rdev-card>']
  }),
  label:get => ({
    css:row(get), wrap:'<div class="trip">', children:[word(get('caption'))],
    after:['<rdev-label>Draft</rdev-label>', '<rdev-label tone="accent">New</rdev-label>', '<rdev-label tone="warning">Waiting</rdev-label>', '<rdev-label tone="bad">Cancelled</rdev-label>']
  }),
  alert:get => ({
    css:card(get, wears(get)), wrap:'<div class="trip">', uses:['button'],
    children:[`<strong>${word(get('caption'))}</strong>`, `<p>${word(get('body'))}</p>`],
    after:['<rdev-alert tone="bad">', '  <strong>The payment did not go through</strong>', '  <p>Your place is held until midnight.</p>', '  <rdev-button kind="quiet" size="small"><button type="button">Pay again</button></rdev-button>', '</rdev-alert>',
      '<rdev-alert tone="good">', '  <strong>Clear sky tonight</strong>', '  <p>We go as planned.</p>', '</rdev-alert>']
  }),
  avatar:get => ({
    css:`.people {
  display: grid;
  justify-items: start;
  gap: 14px;
  width: fit-content;
  margin: 24px auto;
  padding: 24px;
  background: #ffffff;
  color: #1c2420;
  font: 16px/1.45 system-ui;${wears(get) && '\n  ' + wears(get)}
}`, wrap:'<div class="people">', before:['<strong>Going with you</strong>'],
    children:[image('lorikeet', 'Pip'), '<!-- Initials need a name for screen readers. -->', '<span role="img" aria-label="Ida Moen">IM</span>', image('tiger', 'Theo'), '<span role="img" aria-label="and 4 more">+4</span>'],
    after:['<rdev-avatar><span role="img" aria-label="Lena Bąk">LB</span></rdev-avatar>']
  }),
  combobox:get => ({
    css:card(get), wrap:'<form class="trip">', before:['<label for="place">Where to?</label>'],
    children:['<select id="place" name="place">', '  <!-- An empty option lets people clear the field. -->', '  <option value=""></option>',
      ...[['Mountains', ['bromo', 'Mount Bromo', 'Indonesia', 'volcano-morning'], ['etna', 'Etna', 'Italy', 'eruption']], ['Islands', ['acores', 'Açores', 'Portugal', 'wave'], ['vatnajokull', 'Vatnajökull', 'Iceland', 'ice-cave']]]
        .flatMap(([group, ...rows]) => [`  <optgroup label="${group}">`, ...rows.map(([value, name, note, photo]) => `    <option value="${value}" data-note="${note}" data-image="/photos/${photo}.webp">${name}</option>`), '  </optgroup>']), '</select>']
  }),
  calendar:get => ({
    css:card(get, 'width: min(100%, 680px);'), wrap:'<form class="trip">',
    children:['<input type="date" name="from" aria-label="From">', '<input type="date" name="to" aria-label="To">']
  }),
  command:get => ({
    css:card(get, 'width: min(100%, 600px);\n  [data-open-command] { min-height: 44px; margin-bottom: 12px; padding: 0 18px; border: 1px solid; font-weight: 600; }'), wrap:'<div class="trip">', on:{run:'run'},
    script:['function run(event) {', '  console.log(event.detail.value) // for example "weekend"', '}'],
    children:['<button type="button" data-open-command>Open as a window</button>', '<dialog aria-label="Commands" closedby="any">', '  <div>',
      '    <section aria-label="Trip">', '      <button type="button" value="weekend" data-words="dates book">Go next weekend <small>Fills in the calendar</small></button>', '      <!-- Opens the section with the same data-page. -->', '      <button type="button" data-page="place">Change the place <small>Bromo, Tromsø</small></button>', '    </section>',
      '    <section aria-label="Page">', '      <button type="button" value="link">Copy the link <small>Send it to a friend</small></button>', '    </section>',
      '    <section aria-label="Place" data-page="place">', '      <button type="button" value="bromo">Mount Bromo <small>Indonesia</small></button>', '      <button type="button" value="tromso">Tromsø <small>Norway</small></button>', '    </section>', '  </div>', '</dialog>']
  }),
  passcode:get => ({
    css:card(get), wrap:'<form class="trip">', before:['<label for="code">Enter the code</label>'], on:{complete:'check'},
    script:['function check(event) {', "  element.wait('Checking the code')", '  // Ask your server here instead.', '  setTimeout(() => {', "    if (event.detail.code === '246810') element.done('Code accepted')", "    else element.fail('That code is not right. Type it again.')", '  }, 900)', '}'],
    children:['<input id="code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6">']
  }),
  stepper:get => ({
    css:card(get, 'display: flex;\n  align-items: center;\n  font-size: 22px;'), wrap:'<form class="trip">',
    children:['<input id="people" name="people" type="number" min="1" max="24" value="2">'], after:['<label for="people">people</label>']
  }),
  tags:get => ({
    css:card(get), wrap:'<form class="trip">', before:['<label for="topics">Topics</label>'],
    children:['<input id="topics" name="topics" type="text" value="Sunrise, Hiking">']
  }),
  range:get => ({
    css:desk('\nrdev-range { width: 100%; }\n.desk label { justify-self: start; font-weight: 600; }' + fieldInk('.desk rdev-range label > *', get('--range-field'))),
    wrap:'<form class="desk">', before:['<label for="opacity">Opacity</label>'],
    children:['<input id="opacity" name="opacity" type="range" min="0" max="100" step="5" value="65">']
  }),
  color:get => ({
    css:desk('\nrdev-color { width: 100%; }\n.desk label { justify-self: start; font-weight: 600; }' + fieldInk('rdev-color input[type="text"]', get('--color-field'))),
    wrap:'<form class="desk">', before:['<label for="accent">Accent</label>'],
    children:['<input id="accent" name="accent" type="color" value="#52ffc9">']
  }),
  switch:() => ({
    css:`.option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 340px;
  padding: 18px;
  border: 1px solid #cbcec5;
  border-radius: 16px;
  background: #fffef7;
  color: #20251f;
  font: 16px system-ui;
}`,
    wrap:'<label class="option">', before:['Include GPS'],
    children:['<input type="checkbox" role="switch" name="gps">']
  }),
  progress:() => ({
    css:desk(`\nrdev-progress { width: 100%; }\n.next { ${green} }`, true),
    wrap:'<div class="desk">', before:trip,
    script:['function next() {', "  const bar = element.querySelector('progress')", '  bar.value = bar.value < 100 ? bar.value + 25 : 0', '}'],
    children:['<!-- Without value the bar shows moving stripes: the time left is not known. -->', '<progress value="35" max="100" aria-label="Export"></progress>'],
    after:['<button type="button" class="next" @click="next">Next step</button>']
  }),
  autoplay:() => ({
    css:`.filters {
  max-width: 420px;
  padding: 24px;
  background: #101a2e;
  color: white;
  font: 14px system-ui;
  > img { display: block; width: 100%; aspect-ratio: 16 / 9; border-radius: 18px; object-fit: cover; }
  label { display: grid; grid-template-columns: 1fr auto; gap: 6px; margin-top: 16px; }
  input { grid-column: 1 / -1; width: 100%; margin: 0; accent-color: var(--rdev-accent); }
}`,
    wrap:'<div class="filters">', before:[image('lorikeet')], on:{input:'paint'},
    script:['function paint({ currentTarget }) {', "  const inputs = [...currentTarget.querySelectorAll('input')]", "  inputs.forEach(input => { input.previousElementSibling.value = input.value })", "  const filter = inputs.map(({ name, value }) => `${name}(${value})`).join(' ')", '  currentTarget.previousElementSibling.style.filter = filter', '}'],
    children:['<!-- data-autoplay holds the values that the pointer visits. -->',
      ...filters.flatMap(([name, label, min, max, start, stops]) => ['<label>', `  ${label} <output>${start}</output>`, `  <input name="${name}" type="range" min="${min}" max="${max}" step="0.01" value="${start}" data-autoplay="${stops}">`, '</label>'])]
  }),
  'file-drop':get => control('file-drop', get, `
  rdev-file-drop { padding: 1.5em 1em; border: 1px dashed #5e749a; border-radius: 8px; background: #111a29; }
  input { width: 100%; color: inherit; font: inherit; }
  input::file-selector-button { margin-inline-end: .7em; padding: .5em .75em; border: 1px solid #465773; border-radius: 4px; background: #19263d; color: inherit; font: inherit; }`),
  scale:get => control('scale', get),
  signature:get => control('signature', get, box),
  magnet:get => ({
    ...control('magnet', get, `
  p { margin: 0; }
  rdev-magnet { display: flex; gap: 3px; padding: 4px; border: 1px solid #455571; border-radius: 8px; }
  label { flex: 1; padding: .65em; border-radius: 4px; text-align: center; }
  input { accent-color: var(--rdev-accent); }`),
    host:'role="radiogroup" aria-labelledby="size"', before:[`<p id="size">${word(get('caption'))}</p>`], after:[]
  }),
  receipt(get) {
    const message = `'${get('confirmation').replace(/[\\']/g, '\\$&').replaceAll('<', '\\u003c')}'`
    return {
      ...control('receipt', get, `
  --rdev-accent: ${get('--rdev-accent') || '#ff7a4d'};
  --rdev-paper: #101827;
  --rdev-ink: #e5ebf5;
  --rdev-on-accent: #101827;
  --rdev-error: #ff8d9c;
  button { justify-self: start; padding: .55em 1em; border: 0; border-radius: 5px; background: #ff7a4d; color: #101827; font: 600 15px system-ui; }`),
      uses:['field'], wrap:'<form class="field" @submit="save" @input="clear">',
      script:['function clear() {', "  element.textContent = ''", '}', 'function save(event) {', '  event.preventDefault()', "  const name = event.currentTarget.elements.preset.value", '  // Save the name on your server first. Then show the message.', `  element.textContent = ${message}.replace('{name}', () => name)`, '}']
    }
  }
}
