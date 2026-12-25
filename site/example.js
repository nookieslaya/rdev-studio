import {escapeField} from './demos/content.js'
import {properties} from './props.js'
import {examples} from './examples.js'
import {grounded, panels} from './demos/panels.js'
import {assetUrls} from './cdn.js'
// The words of the Toss preview scene.
export const tossWords = 'Lemon, Ginger, Sea salt, Lime, Pink grapefruit, Mint, Yuzu, Blood orange, Basil, Passion fruit, Sour cherry, Peach, Honey, Coconut, Kiwi, Fig, Melon, Pear'
// Build copy-ready code for one element in every supported technology.
// Each line carries the setting it belongs to, so the page can point at it.
const samples = {
  default:'40', unit:'%', swatches:'#52ffc9 #9652ed #2962dc',
  'strap-text':'STUDIO',
  max:'7', ideas:'Wildlife, Drone, Macro', shortcut:'k',
  '--holo-image':'linear-gradient(gold, violet)',
  '--rdev-accent':'#ff7a4d', '--rdev-error':'#ff8f8f', '--rdev-success':'#7fe0b8',
  'aria-label':'Switch the photo', angle:'30', message:'Enter a valid email address.'
}
export const isFlag = row => row[2] === 'attribute present'
export const isSlot = row => row[0].startsWith('slot')
const isCss = row => row[0].startsWith('--') || row[2] === 'CSS property'
export const sample = row => isFlag(row) ? '' : samples[row[0]] ?? (row[3] !== 'none' ? row[3] : row[0] === 'placeholder' ? 'Place or country' : row[2].includes(' | ') ? row[2].split(' | ')[0] : row[3])

export const componentName = key => key === 'fragment' ? 'FragmentCard' : key.replace(/(^|-)(\w)/g, (_, dash, letter) => letter.toUpperCase())

function reactProp(row, value) {
  if (isFlag(row)) return row[1]
  // Props that wrap a CSS variable take plain numbers. The list offset is positive in React.
  const number = /^-?[\d.]+(px|ms|%)?$/.test(value) && row[1] !== 'area'
  if (!number) return `${row[1]}="${value}"`
  const amount = parseFloat(value)
  return `${row[1]}={${row[1] === 'offset' ? Math.abs(amount) : amount}}`
}

const reactStyle = line => { const [name, ...value] = line.split(':'); return `${name.startsWith('--') ? `'${name}'` : name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase())}: '${value.join(':').trim()}'` }
// Examples are written as HTML. JSX names some attributes differently and closes every tag.
export const jsx = line => line.replace(/<!--(.*?)-->/g, '{/*$1*/}').replace(/<[^!>][^>]*>/g, tag => tag
  .replace(/ style="([^"]*)"/, (_, css) => ` style={{ ${css.split(/; */).filter(Boolean).map(reactStyle).join(', ')} }}`)
  .replace(' class=', ' className=').replace(' for=', ' htmlFor=').replace(' srcset=', ' srcSet=').replace(/ tabindex="(-?\d)"/, ' tabIndex={$1}').replace(' crossorigin=', ' crossOrigin=').replace(' commandfor=', ' commandFor=').replace(/ autofocus(?=[ >])/, ' autoFocus')
  .replace(/ stroke-(width|linecap|linejoin)=/g, (_, name) => ' stroke' + name[0].toUpperCase() + name.slice(1) + '=')
  .replace(' autocomplete=', ' autoComplete=').replace(/ maxlength="(\d+)"/, ' maxLength={$1}').replace(' inputmode=', ' inputMode=').replace(/^(<input\b(?![^>]* type="(?:radio|checkbox|hidden|submit)").*) value=/, '$1 defaultValue=').replace(/ checked(?=[ >])/, ' defaultChecked')
  .replace(/^<(img|br|hr|input)\b([^>]*?) ?\/?>$/, '<$1$2 />'))

// `element` in a script stands for the custom element. Each technology reaches it in its own way.
function connect(key, technology, {before = [], after = [], wrap, script, on = {}}) {
  const name = key.replace(/-(\w)/g, (_, letter) => letter.toUpperCase())
  const reach = name + {HTML:'', React:'.current', Vue:'.value', Svelte:''}[technology]
  const listeners = []
  // `@click="save"` on a tag with an id, or on the only tag of its kind.
  const bind = line => line.replace(/<[\w-]+[^>]*? @\w+="[^>]*>/, tag => {
    const target = tag.match(/id="([\w-]+)"/)?.[1].replace(/^/, '#') ?? tag.match(/\w+/)[0]
    return tag.replace(/ @(\w+)="(\w+)"/g, (_, event, run) => {
      if (technology === 'HTML') listeners.push(`document.querySelector('${target}').addEventListener('${event}', ${run})`)
      return {HTML:'', React:` on${event[0].toUpperCase() + event.slice(1)}={${run}}`, Vue:` @${event}="${run}"`, Svelte:` on${event}={${run}}`}[technology]
    })
  })
  const markup = {before:before.map(bind), after:after.map(bind), wrap:wrap && bind(wrap)}
  const attributes = []
  for (const [event, run] of Object.entries(on)) {
    if (technology === 'HTML') listeners.push(`${name}.addEventListener('${event}', ${run})`)
    else attributes.push({React:`on${event[0].toUpperCase() + event.slice(1)}={${run}}`, Vue:`@${event}="${run}"`, Svelte:`on${event}={${run}}`}[technology])
  }
  if (!script) return {markup, script:[], attributes}
  // Only code that uses the element has to find it.
  const ref = script.some(line => /\belement\b/.test(line)) || (technology === 'HTML' && attributes.length < Object.keys(on).length)
  if (ref && technology !== 'HTML') attributes.unshift({React:`ref={${name}}`, Vue:`ref="${name}"`, Svelte:`bind:this={${name}}`}[technology])
  const find = {HTML:`const ${name} = document.querySelector('rdev-${key}')`, React:`const ${name} = useRef(null)`, Vue:`const ${name} = ref(null)`, Svelte:`let ${name}`}[technology]
  return {
    markup, attributes, ref, script:[...(ref ? [find, ''] : []), ...script.map(line => line.replace(/\belement\b/g, reach)), ...(listeners.length ? ['', ...listeners] : [])]
  }
}

// A content setting of the preview. `changed` gives its value only when it is not the one the page starts with.
const read = (key, values) => {
  const {controls, presets} = panels[key]
  const first = name => controls.find(control => control.name === name)?.default
  return examples[key](
    name => values.get(name) ?? (name === 'ground' && grounded.has(key) ? presets[0].tint[0] : null) ?? String(first(name) ?? ''),
    name => {
      const start = name === 'ground' ? presets[0].tint[0] : presets[0].values[name] ?? first(name)
      return values.has(name) && values.get(name) !== String(start) ? values.get(name) : ''
    }
  )
}
// The HTML inside the element, with default settings.
export const insides = key => read(key, new Map()).children.join('')

// Lines of a style attribute: `width: 440px` or [line, setting].
const styleLines = (list, react) => {
  const lines = list.map(item => [item].flat()).map(([text, name]) => [react ? reactStyle(text) + ',' : text + ';', name])
  if (lines.length === 1) return [[react ? `style={{ ${lines[0][0].slice(0, -1)} }}` : `style="${lines[0][0].slice(0, -1)}"`, lines[0][1]]]
  return lines.length ? [[react ? 'style={{' : 'style="'], ...lines.map(([text, name]) => ['  ' + text, name]), [react ? '}}' : '"']] : []
}

function shortExample(key, technology, values, own, styles, look) {
  // An example without styles of its own shows the finished look from the library.
  const parts = {css:'', ...read(key, values), ...look && {style:[], ...look}}
  const box = [...parts.box ?? []]
  // Another look and shared colors go on the box around the example, so its neighbors wear them too.
  const worn = values.get('look')
  if (parts.wrap) {
    if (worn) {
      own = own.filter(([, name]) => name !== 'look')
      parts.wrap = parts.wrap.replace(/>$/, ` look="${worn}">`)
      box.push('padding: 24px', 'background: var(--rdev-ground)', 'color: var(--rdev-ink)')
    }
    if (parts.shared) {
      const colors = styles.filter(([, name]) => name.startsWith('--rdev-'))
      styles = styles.filter(line => !colors.includes(line))
      box.push(...colors)
    }
  }
  const {markup, script, attributes, ref} = connect(key, technology, parts)
  const react = technology === 'React'
  const tag = react ? componentName(key) : `rdev-${key}`
  // Other elements in the example are components in React, and its numbers are not strings.
  const uses = parts.uses ?? []
  const rename = line => [key, ...uses].reduce((text, name) => text.replace(new RegExp(`(</?)rdev-${name}(?![\\w-])([^>]*)`, 'g'),
    (_, start, rest) => start + componentName(name) + rest.replace(/="(-?[\d.]+)"/g, '={$1}')), line)
  const write = react ? line => rename(jsx(line)) : line => line
  const pad = (depth, lines) => lines.map(([text, name]) => [text && ' '.repeat(depth) + text, name])
  const plain = lines => lines.map(line => [line])
  const host = parts.host && (react ? parts.host.replace(/tabindex="(\d)"/, 'tabIndex={$1}') : parts.host)
  const settings = [...own, ...styleLines([...parts.style ?? [], ...styles], react)].map(([text, name]) => ['  ' + text, name])
  // A chosen setting replaces the one the example starts with.
  const set = host && settings.some(([text]) => text.trim().startsWith(host.split('=')[0] + '='))
  const open = [...[...attributes, !set && host].filter(Boolean).map(line => ['  ' + line]), ...settings]
  const body = [
    ...plain(markup.before.map(write)),
    ...(open.length ? [['<' + tag], ...open] : []),
    // Receipt must start empty, without even a line break inside.
    ...(parts.children.length ? [[open.length ? '>' : `<${tag}>`], ...pad(2, plain(parts.children.map(write))), [`</${tag}>`]] : [[(open.length ? '' : '<' + tag) + `></${tag}>`]]),
    ...plain(markup.after.map(write))
  ]
  const [start, end] = parts.wrap ? [write(markup.wrap), `</${react ? rename(parts.wrap).match(/\w+/)[0] : parts.wrap.match(/[\w-]+/)[0]}>`] : []
  const around = styleLines(box, react)
  const element = start ? [...(around.length > 1 ? [[start.slice(0, -1)], ...pad(2, around), ['>']] : [[start.slice(0, -1) + (around.length ? ' ' + around[0][0] : '') + '>', around[0]?.[1]]]), ...pad(2, body), [end]] : body
  // Svelte drops styles for attributes that are not in the markup, such as those the element adds itself.
  const css = pad(2, ((technology === 'Svelte' ? parts.css.replace(/&(\[data-[\w-]+\])/g, '&:global($1)') : parts.css).split('\n').map(line => [line, line.match(/^  (--rdev-[\w-]+):/)?.[1]])))
  // `complete`: the element brings the others itself.
  const load = [key, ...(parts.complete ? [] : uses), ...(worn ? ['flap'] : [])].map(name => `import '@rdev-studio/styles/${name}'`)
  if (react) return [
    ...plain([...(ref ? ["import { useRef } from 'react'"] : []), `import { ${[key, ...uses].map(componentName).join(', ')} } from '@rdev-studio/styles/react'`, ...(worn ? ["import '@rdev-studio/styles/flap'"] : []), '', 'export default function Example() {']),
    ...pad(2, plain(script)), ...(script.length ? [['']] : []),
    ...(parts.css ? [...plain(['  return (', '    <>', '      <style>{`']), ...pad(6, css), ['      `}</style>'], [''], ...pad(6, element), ['    </>']]
      : !start && (parts.before || parts.after) ? [['  return ('], ['    <>'], ...pad(6, element), ['    </>']] : [['  return ('], ...pad(4, element)]),
    ...plain(['  )', '}'])
  ]
  const style = parts.css ? [['<style>'], ...css, ['</style>'], ['']] : []
  const vue = technology === 'Vue'
  const head = [[{HTML:'<script type="module">', Vue:'<script setup>', Svelte:'<script>'}[technology]], ...pad(2, plain([...(vue && ref ? ["import { ref } from 'vue'"] : []), ...load, ...(script.length ? ['', ...script] : [])])), ['</script>'], ['']]
  return vue ? [...head, ['<template>'], ...pad(2, element), ['</template>'], ...(parts.css ? [[''], ...style.slice(0, -1)] : [])] : [...head, ...style, ...element]
}

// `look` replaces parts of the short example, such as its css and children.
export function example(key, technology, values, look) {
  // Copied code has to work anywhere, so photos get full addresses.
  return exampleLines(key, technology, values, look).map(([line, name]) => [assetUrls(line), name])
}

function exampleLines(key, technology, values, look) {
  const rows = properties[key].filter(row => values.has(row[0]))
  const react = technology === 'React'
  const tag = react ? componentName(key) : `rdev-${key}`
  const attributes = [], styles = []
  for (const row of rows) {
    const value = values.get(row[0])
    if (['label', 'message', 'aria-label'].includes(row[0])) attributes.push([`${row[0]}="${escapeField(value)}"`, row[0]])
    else if (react && row[1]) attributes.push([reactProp(row, value), row[0]])
    else if (!isCss(row)) attributes.push([isFlag(row) ? row[0] : `${row[0]}="${value}"`, row[0]])
    else styles.push([`${row[0]}: ${value}`, row[0]])
  }
  return shortExample(key, technology, values, attributes, styles, look)
}
