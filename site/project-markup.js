import {componentName, isFlag} from './example.js'
import {properties} from './props.js'

const names = {
  commandfor:'commandFor', autofocus:'autoFocus', class:'className', for:'htmlFor', tabindex:'tabIndex', crossorigin:'crossOrigin',
  maxlength:'maxLength', srcset:'srcSet', autocomplete:'autoComplete', checked:'defaultChecked'
}
const camel = key => key.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const quote = value => '"' + escape(value).replaceAll('"', '&quot;') + '"'

function prop(row, value) {
  const name = row[1]
  if (isFlag(row)) return name
  if (name !== 'area' && row[2] !== 'text' && /^-?(?:\d*\.)?\d+(px|ms|%)?$/.test(value)) {
    const n = parseFloat(value)
    return name + '={' + (name === 'offset' ? Math.abs(n) : n) + '}'
  }
  return name + '=' + quote(value)
}

function jsxAttributes(el) {
  const rows = properties[el.localName.slice(5)] ?? []
  const result = [], styles = []
  function mapped(key, value) {
    const row = rows.find(([name, react]) => name === key && react)
    if (row) result.push(prop(row, value))
    return !!row
  }
  for (const {name, value} of el.attributes) {
    if (name === 'style') {
      // Keep shorthands like font and background compact.
      for (const declaration of el.style.cssText.split(';')) {
        const colon = declaration.indexOf(':')
        if (colon < 0) continue
        const key = declaration.slice(0, colon).trim()
        const val = declaration.slice(colon + 1).trim()
        if (mapped(key, val)) continue
        const property = key.startsWith('--') ? JSON.stringify(key) : camel(key)
        styles.push(property + ': ' + JSON.stringify(val))
      }
    } else if (mapped(name, value) || (name === 'selected' && el.matches('option'))) continue
    else if (['autofocus','checked','required','disabled','multiple'].includes(name)) result.push(names[name] ?? name)
    else {
      let key = names[name] ?? name
      if (el.matches('input') && name === 'value') key = 'defaultValue'
      if (el.ownerSVGElement && !name.startsWith('aria-')) key = camel(name)
      result.push(key + '=' + quote(value))
    }
  }
  if (el.matches('select')) result.push('defaultValue=' + quote(el.value))
  if (styles.length) result.push('style={{ ' + styles.join(', ') + ' }}')
  return result
}

function render(node, jsx, pad = '', ref = false) {
  if (node.nodeType === 3) {
    const text = node.data
    return jsx && /[{}\n]/.test(text) ? '{' + JSON.stringify(text) + '}' : escape(text)
  }
  const tag = jsx && node.localName.startsWith('rdev-') ? componentName(node.localName.slice(5)) : node.localName
  const attrs = jsx ? jsxAttributes(node) : [...node.attributes].map(({name, value}) =>
    value ? name + '=' + quote(value) : name)
  if (ref) attrs.unshift('ref={stage}')
  let start = '<' + tag
  if (attrs.length) {
    const sep = attrs.length > 1 && attrs.join(' ').length > 92 ? '\n' + pad + '  ' : ' '
    start += sep + attrs.join(sep)
  }
  if (node.matches('img,br,hr,input')) return start + (jsx ? ' />' : '>')
  // A single space between two words in their own elements is part of the text.
  const spaced = node.matches('h1,h2,h3,p')
  const children = [...node.childNodes].filter(n =>
    n.nodeType === 1 || (n.nodeType === 3 && (n.data.trim() || (spaced && n.data === ' '))))
  if (!children.length && jsx) return start + ' />'
  // Preserve inline spacing around words, icons and explicit line breaks.
  const words = !jsx && node.matches('span,small,h1,h2,h3,p,a,button,strong,label')
  const multiline = !words && children.length && children.every(n => n.nodeType === 1)
  const indent = multiline ? pad + '  ' : pad
  const content = children.map(child => (multiline ? '\n' + indent : '') + render(child, jsx, indent)).join('')
  return start + '>' + content + (multiline ? '\n' + pad : '') + '</' + tag + '>'
}

export function markup(root, tags, react, behavior) {
  if (!react) return render(root, false) + '\n'
  const code = render(root, true, '    ', !!behavior)
  const imports = behavior ? "import {connect} from './behavior.js'\n" : ''
  const hooks = behavior ? '  const stage = useRef(null)\n  useEffect(() => connect(stage.current), [])\n\n' : ''
  return `import React${behavior ? ', {useEffect, useRef}' : ''} from 'react'
import { ${tags.map(componentName).join(', ')} } from '@rdev-studio/styles/react'
${imports}
export default function Example() {
${hooks}  return (
    ${code}
  )
}
`
}
