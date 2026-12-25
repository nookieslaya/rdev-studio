import {changedColors, sectionCode} from '../section-code.js'
import {sections, sectionParts, templates, firstLayout} from '../sections.js'
import {escapeField} from './content.js'

const files = import.meta.glob('../../examples/{sections,pages}/**/*.{html,js}', {query:'?raw', import:'default', eager:true})
// The styles and scripts, for the Source tab.
const library = import.meta.glob('../../effects/sections/*.{css,js}', {query:'?raw', import:'default', eager:true})
const read = path => files['../../examples/' + path]
export const isSection = kind => kind in sections

const parts = (kind, layout) => sectionParts(kind, layout, read)
const chosen = (kind, values) => values.get('layout') in sections[kind].layouts ? values.get('layout') : firstLayout(kind)
const written = (kind, values) => templates[kind]?.(read, values.has('headline') ? escapeField(values.get('headline')) : undefined) ?? parts(kind, chosen(kind, values))
export const writeSection = (kind, technology, values) => sectionCode(written(kind, values), technology, values)

export function sectionFiles(kind) {
  const {element = kind} = sections[kind]
  return Object.fromEntries([`${element}.css`, 'colors.css', !sections[kind].site && 'section.css', `${element}.js`].filter(Boolean).map(file => [file, library['../../effects/sections/' + file]]).filter(([, text]) => text))
}

export const frameUrl = (kind, values) => '/frame/?' + new URLSearchParams([['section', kind], ...values])

// What the frame draws. The styles come first, so the section never shows without them.
export function drawSection(kind, values) {
  const layout = chosen(kind, values), all = parts(kind, layout)
  // The library brings the styles: here the section only gets the fonts of the page and the chosen colors.
  const look = values.get('look') ?? all.look, font = kind === 'club' ? '"Sofia Sans"' : 'Onest'
  const css = `body { font-family: ${font}, system-ui, sans-serif; --rdev-font-title: "Funnel Display", system-ui, sans-serif; }\nrdev-${all.name} { ${look ? '' : changedColors(all, values).map(([name, value]) => `${name}: ${value};`).join(' ')} }`
  return {layout, html:all.html, css, look, tag:'rdev-' + all.name}
}

// The preview is a page of its own: sections are made for a whole window, not for a box inside this one.
export function mountSection(kind, title) {
  const stage = document.querySelector('.stage')
  const frame = Object.assign(document.createElement('iframe'), {title:`Preview: ${title}`})
  frame.className = 'section-frame'
  stage.classList.add('section-stage')
  stage.querySelector('#art').replaceWith(frame)
  // On a wide stage the section is laid out for a desktop window and scaled down.
  new ResizeObserver(([{contentRect:{width, height}}]) => {
    if (!width || !height) return
    const wide = width > 500 ? Math.max(1280, width) : width
    frame.style.width = wide + 'px'
    frame.style.height = height * wide / width + 'px'
    frame.style.scale = width / wide
  }).observe(stage)

  const {layouts, site} = sections[kind]
  const bar = document.createElement('div')
  bar.className = 'layouts'
  bar.innerHTML = `<rdev-segment role="group" aria-label="${site ? 'Page' : 'Layout'}">${Object.entries(layouts).map(([id, name], index) =>
    `<button type="button" value="${id}" aria-pressed="${!index}">${name}</button>`).join('')}</rdev-segment><a target="_blank" rel="noopener">Full size<span class="visually-hidden"> (opens in a new tab)</span></a>`
  stage.before(bar)

  let current
  // A link inside the preview of a site turns the switch, so the code follows. It works before the photos are loaded.
  window.turnLayout = layout => bar.querySelector(`[value=${layout}]`).click()
  frame.addEventListener('load', () => {
    if (current) frame.contentWindow.draw?.(kind, current)
  })
  return {
    bar,
    apply(values) {
      current = new Map(values)
      const layout = chosen(kind, values)
      for (const button of bar.querySelectorAll('button')) if ((button.value === layout) !== (button.getAttribute('aria-pressed') === 'true')) button.setAttribute('aria-pressed', button.value === layout)
      bar.querySelector('a').href = frameUrl(kind, current)
      if (!frame.src) frame.src = frameUrl(kind, current)
      else frame.contentWindow?.draw?.(kind, current)
    }
  }
}
