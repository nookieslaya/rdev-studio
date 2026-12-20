import {assetUrls} from './project-stage.js'

// Split lists outside :is(), :not() and :has().
function selectors(text) {
  let depth = 0, start = 0
  const list = []
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '(') depth++
    if (text[i] === ')') depth--
    if (!depth && text[i] === ',') {
      list.push(text.slice(start, i).trim())
      start = i + 1
    }
  }
  return [...list, text.slice(start).trim()]
}

function simplify(root, selector) {
  return selector.replace(/^#detail /, '').replace(':not(.preset-stage)', '')
    .replace(/\[data-theme="?([\w-]+)"?\]/g, (_, theme) => '.' + theme.toLowerCase())
    .replace(/:is\(([^():]+)\)/g, (original, group) => {
      const parts = selectors(group).filter(part => matches(root, part))
      return parts.length === 1 ? parts[0] : original
    })
}

function matches(root, selector) {
  if (['body','html',':root'].includes(selector)) return true
  if (selector === ':focus-visible') return !!root.querySelector('input,button,select,[tabindex]')
  const base = selector.replace(/::[\w-]+(?:\([^)]*\))?|:(hover|active|focus-visible|focus-within|focus|checked|disabled|defined)\b/g, '')
  try {
    return !base || root.matches(base) || !!root.querySelector(base)
  } catch {
    return false
  }
}

export function projectCss(root, sheets) {
  const fonts = [], animations = [], variables = new Map()
  const fixed = root.querySelector(':scope > rdev-flow, .scene.dock')
  const size = '--stage-height: 100dvh; min-height: var(--stage-height);' +
    (fixed ? ' height: var(--stage-height);' : '')
  function collect(rules) {
    const lines = new Set()
    for (const rule of rules) {
      if (rule instanceof CSSFontFaceRule) fonts.push(rule)
      else if (rule instanceof CSSKeyframesRule) animations.push(rule)
      else if (rule.selectorText) {
        const list = selectors(rule.selectorText)
          .map(s => simplify(root, s))
          .filter(s => matches(root, s))
        if (!list.length) continue
        let css = rule.style.cssText
        if (list.includes(':root')) {
          for (const key of rule.style) {
            if (key.startsWith('--')) variables.set(key, rule.style.getPropertyValue(key).trim())
          }
          css = css.replace(/(?:--[\w-]+|scroll-padding-top|scrollbar-color):[^;]*;\s*/g, '')
        }
        if (list.some(s => !s.includes('::') && s !== '*' && root.matches(s))) {
          css = css.replace(/(?:^|(?<=;))\s*(?:--stage-height|min-height|max-height|height):[^;]*;/g, '').trim()
        }
        if (css) lines.add(list.join(', ') + ' { ' + css + ' }')
      } else if (rule.cssRules) {
        const inner = collect(rule.cssRules)
        if (inner) lines.add(rule.cssText.split('{')[0] + '{\n' + inner.replace(/^/gm, '  ') + '\n}')
      }
    }
    return [...lines].join('\n')
  }
  const lines = [collect(sheets.flatMap(sheet => [...sheet.cssRules])), '.stage { ' + size + ' }']
  for (const rule of animations) {
    if (lines.some(line => line.includes(rule.name))) lines.push(rule.cssText)
  }
  const used = new Set(['--rdev-accent'])
  function dependencies(css) {
    for (const [, key] of css.matchAll(/var\(\s*(--[\w-]+)/g)) used.add(key)
  }
  lines.forEach(dependencies)
  const declarations = []
  for (const key of used) {
    const value = variables.get(key)
    if (!value) continue
    dependencies(value)
    declarations.push('  ' + key + ': ' + value + ';')
  }
  if (declarations.length) lines.unshift(':root {\n' + declarations.join('\n') + '\n}')
  const css = lines.join('\n')
  const faces = fonts.filter(rule => css.includes(rule.style.getPropertyValue('font-family').replace(/["']/g, '')))
  return assetUrls([...new Set(faces.map(rule => rule.cssText)), css].join('\n') + '\n')
}
