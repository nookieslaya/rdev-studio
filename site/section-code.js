import {componentName, jsx} from './example.js'
import {assetUrls, sectionTag} from './cdn.js'

const indent = (text, depth) => text.replace(/^(?=.)/gm, ' '.repeat(depth))

const isDark = paper => {
  const [r, g, b] = paper ? [1, 3, 5].map(at => parseInt(paper.slice(at, at + 2), 16)) : [255, 255, 255]
  return r * .3 + g * .59 + b * .11 < 110
}
// What the sections look like without any color of yours.
const plain = {accent:'#2b1036', 'on-accent':'#ffffff', paper:'#ffffff', ink:'#2b1036', pop:'#ff8fb8', 'on-pop':'#2b1036', radius:'0px', error:'#b3203a', 'error-soft':'#ffb4c4'}
const plainSite = {...plain, error:'#a81f36', 'error-soft':'#f7d5d6', success:'#12684a', 'success-soft':'#cde9d8', warning:'#7d4700', 'warning-soft':'#fbe3bd'}
const known = new Set(Object.keys(plainSite))

// The colors to write: those of the site and those chosen in the panel, without the ones the library has anyway.
export function changedColors({site, colors = {}, own:start}, values) {
  const own = {...site ? plainSite : plain, ...start}, all = {...colors}
  for (const [name, value] of values) if (known.has(name.slice(7))) all[name.slice(7)] = value
  const list = Object.entries(all).filter(([name, value]) => own[name] !== value).map(([name, value]) => ['--rdev-' + name, value])
  for (const [name, value] of values) if (name.startsWith('--fan-')) list.push([name, value])
  // Native parts of forms, such as the arrows of a list, follow a dark paper.
  return isDark(all.paper) ? [...list, ['color-scheme', 'dark']] : list
}

const reactTags = (html, names) => names.reduce((text, name) => text.replace(new RegExp(`(</?)rdev-${name}(?![\\w-])([^>]*)`, 'g'),
  (_, start, rest) => start + componentName(name) + rest.replace(/="(-?[\d.]+)"/g, '={$1}')), jsx(html))
  .replaceAll(' fetchpriority=', ' fetchPriority=')
  .replaceAll(' srcset=', ' srcSet=')
  .replace(/ rows="(\d+)"/g, ' rows={$1}')

const components = html => [...new Set(Array.from(html.matchAll(/<rdev-([\w-]+)/g), ([, name]) => name))].sort()

// One import, the content and the changed colors. `parts` holds the html and, when the page brings data of its own, js.
export function sectionCode(parts, technology, values = new Map()) {
  // The Flap look has colors of its own.
  const look = values.get('look') ?? parts.look, flap = look?.startsWith('flap')
  const {name, site} = parts, colors = flap ? [] : changedColors(parts, values), react = technology === 'React'
  // The page of the club brings the look with it.
  const wear = flap && !parts.look ? `import '@rdev-studio/styles/flap'` : ''
  const load = `import '@rdev-studio/styles/sections/${name}'${wear && '\n' + wear}`
  const logic = parts.js && assetUrls(parts.js.trim().replace('export function connect', 'function connect'), sectionTag)
  const what = site ? 'page' : 'section'
  const style = !colors.length ? '' : react ? ` style={{ ${colors.map(([key, value]) => `${key === 'color-scheme' ? 'colorScheme' : `'${key}'`}: '${value}'`).join(', ')} }}` : ` style="${colors.map(([key, value]) => `${key}: ${value};`).join(' ')}"`
  const text = assetUrls((look ? parts.html.replace(/ look="[^"]*"/, '').replace(new RegExp(`<rdev-${name}`), `$& look="${look}"`) : parts.html).trim(), sectionTag)
  const root = (html, attribute) => html.replace(new RegExp(`<(rdev-${name}|${componentName(name)})[^>]*`), '$&' + style + (logic ? ' ' + attribute : ''))

  if (react) {
    const names = components(text)
    // A comment above the element would be a second root.
    const [, note, markup] = text.match(/^(?:<!-- ([^]*?) -->\n)?([^]*)$/)
    return `${logic ? "import { useEffect, useRef } from 'react'\n" : ''}import { ${names.map(componentName).join(', ')} } from '@rdev-studio/styles/react'${wear && '\n' + wear}

${logic ? logic + '\n\n' : ''}${note ? `// ${note}\n` : ''}export default function ${site ? 'Page' : 'Section'}() {
${logic ? `  const ${what} = useRef(null)\n  useEffect(() => connect(${what}.current), [])\n\n` : ''}  return (
${indent(root(reactTags(markup, names), `ref={${what}}`), 4)}
  )
}`
  }
  if (technology === 'Vue') return `<script setup>
${indent([logic && "import { onBeforeUnmount, onMounted, ref } from 'vue'", load, logic && '\n' + logic + `

const ${what} = ref(null)
let disconnect
onMounted(() => { disconnect = connect(${what}.value) })
onBeforeUnmount(() => disconnect())`].filter(Boolean).join('\n'), 2)}
</script>

<template>
${indent(root(text, `ref="${what}"`), 2)}
</template>`
  if (technology === 'Svelte') return `<script>
${indent([logic && "import { onMount } from 'svelte'", load, logic && '\n' + logic + `

let ${what}
onMount(() => connect(${what}))`].filter(Boolean).join('\n'), 2)}
</script>

${root(text, `bind:this={${what}}`)}`
  const bare = root(text, '').replace(/ (?=>)/, '')
  return `<script type="module">
${indent(load + (logic ? '\n\n' + logic + `\n\nconnect(document.querySelector('rdev-${name}'))` : ''), 2)}
</script>

${bare}`
}
