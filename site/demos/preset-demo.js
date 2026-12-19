import {installCommand} from '../command.js'
import markup from '../../examples/preset/form.html?raw'
import styles from '../../examples/preset/form.css?raw'
import '../../examples/preset/form.css'
import behavior from '../../examples/preset/behavior.js?raw'
import {connectPreset} from '../../examples/preset/behavior.js'

export function initPreset() {
  const find = selector => document.querySelector(selector)
  const title = 'Create Preset'
  document.title = title + ' · rdev/studio'
  find('h1').textContent = find('.crumb strong').textContent = title
  find('.intro p').textContent = 'A name, an intensity and a thumbnail in one form. Presets are saved locally in this browser.'
  find('.component-tag').textContent = 'HTML / React'
  find('.hint span').textContent = 'Move between the fields with Tab and save the preset.'
  find('.stage').classList.add('select-stage', 'preset-stage')
  find('#art').outerHTML = markup
  const form = find('.preset-form')
  connectPreset(form)
  const reset = find('#reset')
  find('.settings').innerHTML = '<label class="light-color">Form accent<input type="color" value="#ff7a4d"></label>'
  find('.settings').append(reset)
  const color = find('.settings input')
  const applyColor = () => form.style.setProperty('--rdev-accent', color.value)
  color.addEventListener('input', applyColor)
  reset.onclick = () => { form.reset(); color.value = color.defaultValue; applyColor() }
  const themedCSS = () => styles.replace('#ff7a4d', color.value)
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
