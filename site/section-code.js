import {componentName, jsx} from './example.js'
import {assetUrls, sectionTag} from './cdn.js'

const indent = (text, depth) => text.replace(/^(?=.)/gm, ' '.repeat(depth))

// The colors of the section are written into its own CSS, so the copied code needs no other changes.
export function sectionCss({base, css}, values) {
  let text = base
  for (const [name, value] of values) if (name.startsWith('--rdev-')) text = text.replace(new RegExp(`(${name}: )[^;]+`), '$1' + value)
  const paper = values.get('--rdev-paper')
  const [r, g, b] = paper ? [1, 3, 5].map(at => parseInt(paper.slice(at, at + 2), 16)) : [255, 255, 255]
  // Native parts of forms, such as the arrows of a list, follow a dark paper.
  if (r * .3 + g * .59 + b * .11 < 110) text = text.replace('.section {\n', '.section {\n  color-scheme: dark;\n')
  return text + '\n' + css
}

const components = html => [...new Set(Array.from(html.matchAll(/<rdev-([\w-]+)/g), ([, name]) => name))].sort()

// `parts` holds the files of one layout: html, css, base and, when it has a script, js.
export function sectionCode(parts, technology, values = new Map()) {
  const html = assetUrls(parts.html.trim(), sectionTag), css = assetUrls(sectionCss(parts, values), sectionTag).trim()
  const names = components(html)
  const logic = parts.js && assetUrls(parts.js.trim().replace('export function connect', 'function connect'), sectionTag)
  const what = parts.site ? 'page' : 'section'
  const load = names.map(name => `import '@rdev-studio/styles/${name}'`).join('\n')
  // The first tag is the section or the page itself.
  const root = (text, attribute) => logic ? text.replace(/^<\w+/, '$& ' + attribute) : text

  if (technology === 'React') {
    const markup = names.reduce((text, name) => text.replace(new RegExp(`(</?)rdev-${name}(?![\\w-])([^>]*)`, 'g'),
      (_, start, rest) => start + componentName(name) + rest.replace(/="(-?[\d.]+)"/g, '={$1}')), jsx(html))
      .replaceAll(' fetchpriority=', ' fetchPriority=')
      .replace(/ rows="(\d+)"/g, ' rows={$1}')
    return `${logic ? "import { useEffect, useRef } from 'react'\n" : ''}import { ${names.map(componentName).join(', ')} } from '@rdev-studio/styles/react'

${logic ? logic + '\n\n' : ''}export default function ${parts.site ? 'Page' : 'Section'}() {
${logic ? `  const ${what} = useRef(null)\n  useEffect(() => connect(${what}.current), [])\n\n` : ''}  return (
    <>
      <style>{\`
${indent(css, 8)}
      \`}</style>

${indent(root(markup, `ref={${what}}`), 6)}
    </>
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
${indent(root(html, `ref="${what}"`), 2)}
</template>

<style>
${indent(css, 2)}
</style>`
  if (technology === 'Svelte') {
    const [fonts, rules] = [css.match(/^(?:@font-face .*\n)*/)[0].trim(), css.replace(/^(?:@font-face .*\n)*/, '').trim()]
    return `<script>
${indent([logic && "import { onMount } from 'svelte'", load, logic && '\n' + logic + `

let ${what}
onMount(() => connect(${what}))`].filter(Boolean).join('\n'), 2)}
</script>

${root(html, `bind:this={${what}}`)}

<style>
${indent(fonts, 2)}

  /* The elements add their own tags and attributes, so Svelte must keep every rule. */
  :global {
${indent(rules, 4)}
  }
</style>`
  }
  return `<script type="module">
${indent(load + (logic ? '\n\n' + logic + `\n\nconnect(document.querySelector('.${parts.site ? 'site' : 'section'}'))` : ''), 2)}
</script>

<style>
${indent(css, 2)}
</style>

${html}`
}
