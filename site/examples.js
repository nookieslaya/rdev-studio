import {escapeField, ink} from './demos/content.js'
import {panels} from './demos/panels.js'

// One short example per effect. The code card and Open in StackBlitz both use it, in all four formats.
// Each entry gets the panel values and returns:
//   css      styles that make the example look like the preview
//   children lines inside the element, written as HTML; comments become JSX comments
//   before   lines above the element. `@click="name"` runs a function from `script`; the tag needs a class
//   script   function lines. `element` is the custom element itself
const word = value => escapeField(value.trim())
const shapes = {
  citrus:'<circle cx="32" cy="32" r="27" /><path d="M32 13v38M13 32h38M19 19l26 26M45 19 19 45" />',
  leaf:'<path d="M14 50C14 26 28 12 52 12 52 36 38 50 14 50ZM14 50 40 24" />',
  berry:'<circle cx="22" cy="28" r="11" /><circle cx="43" cy="28" r="11" /><circle cx="32" cy="46" r="11" />'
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
  })
}
