import {escapeField} from './content.js'
import {installCommand} from '../command.js'
import hero from '../../examples/hero/hero.html?raw'
import css from '../../examples/hero/hero.css?raw'
import '../../examples/hero/hero.css'

import markup from '../../examples/preset/form.html?raw'
import styles from '../../examples/preset/form.css?raw'
import '../../examples/preset/form.css'
import behavior from '../../examples/preset/behavior.js?raw'
import {connectPreset} from '../../examples/preset/behavior.js'

export function mountTemplate(name) {
  const box = document.createElement('template')
  box.innerHTML = name === 'hero' ? hero.replaceAll('h1>', 'h2>') : markup
  const el = box.content.firstElementChild
  if (name === 'hero') el.onclick = event => { if (event.target.closest('a')) event.preventDefault() }
  else connectPreset(el)
  return el
}

export function templateFiles(name, values) {
  if (name === 'hero') return heroFiles(values)
  const themedCSS = () => styles.replace('#ff7a4d', values.get('--rdev-accent') ?? '#ff7a4d')
  const logic = behavior.replace('export function connectPreset', 'function connectPreset')
  const components = {signature:'Signature', 'field-note':'FieldNote', scale:'Scale', 'file-drop':'FileDrop', receipt:'Receipt'}
  const jsx = markup.replace(/rdev-([\w-]+)/g, (_, tag) => components[tag])
    .replace('class=', 'className=').replaceAll(' for=', ' htmlFor=').replace('maxlength=', 'maxLength=')
    .replace(' value="60"', ' defaultValue="60"').replaceAll(/<input([^>]+)>/g, '<input$1 />')
    .replace(/(id|htmlFor)="preset-(name|power|image)"/g, "$1={id + '-$2'}")
    .replace('<form ', '<form ref={ref} ')
  return {
    get Usage() {
      return `<!-- ${installCommand} -->\n<style>\n${themedCSS()}</style>\n${markup}\n<script type="module">\nimport '@rdev-studio/styles'\n${logic}\nconnectPreset(document.querySelector('.preset-form'))\n</script>`
    },
    get React() {
      return `import React, { useEffect, useId, useRef } from 'react'\nimport { ${Object.values(components).join(', ')} } from '@rdev-studio/styles/react'\n\n${logic}\nexport default function PresetForm() {\n  const id = useId()\n  const ref = useRef(null)\n  useEffect(() => connectPreset(ref.current), [])\n  return (<>\n    <style>{${JSON.stringify(themedCSS())}}</style>\n    ${jsx.trim()}\n  </>)\n}`
    }
  }
}

function heroFiles(values) {
  const changed = () => [...values].filter(([key]) => key.startsWith('--'))
  const html = () => hero.trim().replaceAll('src="/', `src="${location.origin}/`)
  const title = code => code.replace('Your headline goes here', () => escapeField(values.get('headline') ?? 'Your headline goes here'))
  return {
    'hero.css':css,
    get Usage() {
      const style = changed().map(([key, value]) => `${key}: ${value}`).join('; ')
      return `<!-- ${installCommand} -->\n<style>\n${css}</style>\n${title(html()).replace('class="fan-hero"', `class="fan-hero"${style && ` style="${style}"`}`)}\n<script type="module">\nimport '@rdev-studio/styles/card-fan'\nimport '@rdev-studio/styles/holo'\n</script>`
    },
    get React() {
      const style = changed().map(([key, value]) => `'${key}': '${value}'`).join(', ')
      const jsx = html().replaceAll('rdev-holo', 'Holo').replaceAll('rdev-card-fan', 'CardFan').replaceAll('class=', 'className=').replaceAll('tabindex="-1"', 'tabIndex={-1}')
        .replace(/<img([^>]+)>/g, '<img$1 />')
        .replace('className="fan-hero"', `className="fan-hero"${style && ` style={{${style}}}`}`)
      return `import { CardFan, Holo } from '@rdev-studio/styles/react'\n\nexport default function Hero() {\n  return (\n    <>\n    <style>{${JSON.stringify(css)}}</style>\n    ${title(jsx).replaceAll('\n', '\n    ')}\n    </>\n  )\n}`
    }
  }
}
