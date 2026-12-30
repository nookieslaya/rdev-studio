import {effectUrl, galleryUrl} from './routes.js'
import {effects, effectCount, categories, icons, colors, deck} from './catalog.js'
import {codeLines, languageOf} from './highlight.js'
import {icon} from './icons.js'
import {play} from './play.js'
import {connectCopy} from './copy.js'
import {example} from './example.js'

const find = (selector, root = document) => root.querySelector(selector)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const photo = (name, alt = '', attributes = '') => `<img src="/photos/${name}.webp" alt="${alt}" ${attributes}>`
const element = html => document.createRange().createContextualFragment(html).firstElementChild

// The opening. Each scene is [instruction, element, class of the words]. Squish holds the words, so its drops avoid them.
const scenes = {
  Trail:['Move to leave photographs behind', `<rdev-trail tabindex="0" role="group" aria-label="Trail of photographs">${['tiger', 'wave', 'lorikeet', 'aurora', 'fox', 'balloons'].map(name => photo(name)).join('')}</rdev-trail>`, 'light shade'],
  Fluid:['Move to stir the colors', '<rdev-fluid></rdev-fluid>', 'light corner'],
  Squish:['Press or drag through the drops', '<rdev-squish amount=".3" size="1.25"></rdev-squish>', ''],
  Peek:['Move to see the night, click or press Enter to stay', `<rdev-peek label="Switch between day and night"><div>${photo('volcano-morning')}</div><div>${photo('aurora')}</div></rdev-peek>`, 'light shade'],
  Aurora:['Move to light up the sky, click for a flare', '<rdev-aurora level=".45"></rdev-aurora>', 'light shade']
}
function connectScenes() {
  const live = find('.opening-live')
  const words = find('.words')
  const dial = find('.dial rdev-segment')
  function show(name) {
    const [text, html, look] = scenes[name]
    const scene = element(html)
    words.className = 'words ' + look
    if (name === 'Squish') scene.append(words)
    live.replaceChildren(scene, ...(name === 'Squish' ? [] : [words]))
    find('.dial p').textContent = text
    // Peek turns over on Enter. Here a mouse click does the same.
    if (name === 'Peek') scene.addEventListener('click', event => { if (event.detail && !reduced.matches) scene.click() })
  }
  dial.addEventListener('change', event => {
    const change = () => show(event.detail.value)
    document.startViewTransition && !reduced.matches ? document.startViewTransition(change) : change()
  })
  show('Trail')
}

// The same photo in five elements. They take turns on screen until a visitor joins in.
function connectSame() {
  const list = find('.same ul')
  list.innerHTML = ['slats', 'holo', 'wake', 'halftone', 'raster'].map(name =>
    `<li><div class="same-live"><rdev-${name}>${photo('lorikeet', 'Rainbow lorikeet')}</rdev-${name}></div><a href="${effectUrl(name)}"><code>&lt;rdev-${name}&gt;</code>${icon('forward')}</a></li>`).join('')
  let turn = 0
  let timer
  let stop
  const next = () => {
    if (document.hidden || reduced.matches || list.matches(':hover, :focus-within')) return
    stop = play(find('.same-live > *', list.children[turn++ % list.children.length]), {duration:4600})
  }
  new IntersectionObserver(([entry]) => {
    clearInterval(timer)
    if (!entry.isIntersecting) return stop?.()
    next()
    timer = setInterval(next, 1500)
  }, {threshold:.4}).observe(list)
}

const dials = [['twist', 'Twist', 0, 4, .05, 1.6, '2.8 0.8'], ['wave', 'Wave', 0, 1, .01, .45, '0.76 0.28'], ['spread', 'Spread', 0, 1, .01, .35, '0.72 0.32'], ['angle', 'Angle', -45, 45, 1, -12, '14 -18'], ['speed', 'Speed', 0, 2, .01, .55, '1.3 0.45']]
const tints = [['--flow-from', 'Start', '#ff8fb8'], ['--flow-to', 'End', '#93e3bd']]
// The preview uses the same CSS and HTML as the copied code.
const look = {
  css:`rdev-flow {
  display: grid;
  align-content: end;
  box-sizing: border-box;
  min-height: 460px;
  padding: clamp(24px, 4vw, 56px);
  background: #16061f;
  color: white;
  font: 17px/1.5 system-ui;
  h2 { max-width: 11ch; margin: 0; font: 650 clamp(42px, 5vw, 74px)/1 system-ui; letter-spacing: -.04em; }
  p { margin: 16px 0 0; }
}`,
  children:['<h2>Calm seas for busy teams</h2>', '<p>Keep projects and plans in one place.</p>']
}
function connectStudio() {
  const studio = find('.studio')
  const code = find('code', studio)
  const technology = find('.studio-code rdev-segment')
  const values = new Map([...dials.map(dial => [dial[0], String(dial[5])]), ...tints.map(([name,, color]) => [name, color])])
  find('.studio-live').innerHTML = `<style>@scope (.studio-live) { ${look.css} }</style><rdev-flow class="own">${look.children.join('')}</rdev-flow>`
  find('rdev-autoplay', studio).innerHTML = dials.map(([name, label, min, max, step, value, go]) =>
    `<div class="dialrow">${label}<rdev-range chip><input type="range" aria-label="${label}" name="${name}" min="${min}" max="${max}" step="${step}" value="${value}" data-autoplay="${go}"></rdev-range></div>`).join('')
  find('.colors', studio).innerHTML = tints.map(([name, label, value]) =>
    `<div>${label}<rdev-color popup swatches="#ff8fb8 #c7b5ff #93e3bd #ffad70 #84c5eb #ffffff"><input type="color" aria-label="${label} color" name="${name}" value="${value}"></rdev-color></div>`).join('')
  const flow = find('rdev-flow', studio)
  let active = 'HTML'
  let texts = []
  const apply = (name, value) => name.startsWith('--') ? flow.style.setProperty(name, value) : flow.setAttribute(name, value)
  // Only lines that changed are replaced, so the scroll position and a selection stay in place.
  function write(edited) {
    const pairs = example('flow', active, values, look)
    const lines = codeLines(pairs.map(([line]) => line).join('\n'), languageOf(active))
    lines.forEach((line, index) => {
      const name = pairs[index][1]
      if (name) line.classList.add('is-setting')
      if (!edited) return
      const old = code.children[index]
      if (texts[index] !== pairs[index][0]) old.replaceWith(line)
      code.children[index].classList.toggle('is-editing', name === edited)
    })
    if (!edited) code.replaceChildren(...lines)
    texts = pairs.map(([line]) => line)
  }
  for (const [name, value] of values) apply(name, value)
  write()
  find('.panel', studio).addEventListener('input', ({target:{name, value}}) => {
    if (!values.has(name)) return
    values.set(name, value)
    apply(name, value)
    write(name)
  })
  technology.addEventListener('change', event => { active = event.detail.value; write() })
  connectCopy(find('.copy-example', studio), code)
}

// One live sample for every category: the effect, its background and its content.
const word = (name, text, look) => `<rdev-${name} class="${look}">${text}</rdev-${name}>`
// A section or a page needs a window of its own. It never scrolls, so the page under it still does.
const frame = (section, title, attributes = '') => `<iframe class="fill" src="/frame/?section=${section}" title="Preview: ${title}" scrolling="no" ${attributes}></iframe>`
const samples = {
  photo:['slats', '#ffad70', `<rdev-slats class="shot">${photo('balloons', 'Hot air balloons at sunset')}</rdev-slats>`],
  photos:['arc', '#173932', `<rdev-arc>${deck}</rdev-arc>`],
  cards:['stack', '#2c4a96', `<rdev-stack spread="9">${deck}</rdev-stack>`],
  backgrounds:['beams', '#051218', '<rdev-beams class="fill"></rdev-beams>'],
  text:['swell', '#ff7043', word('swell', 'After dark', 'big-word')],
  navigation:['dock', '#dfe6f7', `<rdev-dock>${icons.slice(0, 5).join('')}</rdev-dock>`],
  cursor:['trail', '#ff602a', `<rdev-trail class="fill" tabindex="0" role="group" aria-label="Trail of photographs">${['tiger', 'fox', 'wave', 'eruption', 'lorikeet'].map(name => photo(name)).join('')}</rdev-trail>`],
  basics:['choice', '#93e3bd', '<div class="fields"><rdev-choice card><label><input type="radio" name="camera" checked><span>I bring my own</span><small>Any camera with a manual mode</small></label><label><input type="radio" name="camera"><span>Lend me one</span><small>Full frame and tripod</small></label></rdev-choice></div>'],
  page:['pagination', '#ffd35c', '<div class="fields"><rdev-pagination page="4" pages="12"></rdev-pagination></div>'],
  buttons:['burst', '#ffdfcd', '<rdev-burst><button type="button" aria-pressed="false">Save to favorites</button></rdev-burst>'],
  interface:['fold', '#cfe0ee', '<rdev-fold class="answers"><details open><summary>Can I come alone?</summary><p>Yes, about half of our guests do.</p></details><details><summary>Do I need a good camera?</summary><p>A phone with a night mode is enough.</p></details></rdev-fold>'],
  forms:['range', '#ffc857', '<div class="fields"><div>Opacity<rdev-range chip unit="%" default="40"><input type="range" aria-label="Opacity" value="65"></rdev-range></div><div class="row">Accent<rdev-color><input type="color" aria-label="Accent" value="#9652ed"></rdev-color></div><label class="row">Include GPS<rdev-switch><input type="checkbox" role="switch" checked></rdev-switch></label></div>'],
  templates:['heroes', '#1b2a44', frame('heroes&layout=night', 'Heroes')],
  // Only its first screen shows, so its links stay out of the Tab order.
  pages:['club', '#1d1124', frame('club', 'Music Club', 'inert')]
}
function connectKinds() {
  const section = find('.kinds')
  const list = find('ul', section)
  const live = find('.kind-live')
  const count = id => effects.filter(effect => effect.category === id).length
  list.innerHTML = Object.keys(samples).map((id, index) => `<li><button type="button" value="${id}" aria-pressed="${!index}">${categories[id]}<small>${count(id)}</small></button></li>`).join('')
  let open
  function show(id) {
    if (open === id) return
    open = id
    const [slug, ground, html] = samples[id]
    for (const button of list.querySelectorAll('button')) button.setAttribute('aria-pressed', button.value === id)
    live.style.background = ground
    live.innerHTML = html
    live.querySelectorAll('rdev-dock > button').forEach((button, index) => button.style.setProperty('--dock-item', colors[index]))
    find('.kind-name').innerHTML = `Shown here: <a href="${effectUrl(slug)}">${effects.find(effect => effect.slug === slug).title}</a>`
    const link = find('.kind > .text-link')
    link.href = galleryUrl({category:id})
    link.textContent = `See all ${count(id)} in ${categories[id]}`
    if (id !== 'forms' && live.firstElementChild.localName !== 'iframe') requestAnimationFrame(() => play(live.firstElementChild))
  }
  const pick = event => {
    const button = event.target.closest('button')
    if (button && (event.type === 'click' || event.pointerType === 'mouse')) show(button.value)
  }
  list.addEventListener('click', pick)
  list.addEventListener('pointerover', pick)
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) { observer.disconnect(); if (!open) show('photo') }
  }, {rootMargin:'200px'})
  observer.observe(section)
}

export function connectHome() {
  find('[data-total]').textContent = `${effectCount} effects`
  find('#install h2').textContent = 'Install once. Use any tag.'
  connectScenes()
  connectSame()
  connectStudio()
  connectKinds()
}
