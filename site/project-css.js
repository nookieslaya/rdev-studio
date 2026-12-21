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

// The build joins selector lists into one :is(). Open it again to drop the parts of other pages.
function unwrap(selector) {
  if (!selector.startsWith(':is(')) return [selector]
  let depth = 1, end = 4
  while (depth) depth += {'(':1, ')':-1}[selector[end++]] ?? 0
  return end === selector.length ? selectors(selector.slice(4, -1)) : [selector]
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
  // These states only exist after the exported elements are connected.
  if (/\[data-(live|peek|free)\]/.test(selector)) {
    const scene = selector.match(/^\.scene\.(peek|roam|toss)\b/)
    if (scene && root.querySelector(scene[0])) return true
  }
  if (/\[(grown|data-expand|pinned)\]/.test(selector) && root.querySelector('.layout-scroll')) {
    const scene = selector.match(/^\.scene\.[a-z-]+/)
    if (scene && root.querySelector(scene[0])) return true
  }
  const base = selector.replace(/::[\w-]+(?:\([^)]*\))?|:(hover|active|focus-visible|focus-within|focus|checked|disabled|defined)\b/g, '')
  try {
    return !base || root.matches(base) || !!root.querySelector(base)
  } catch {
    return false
  }
}

export function projectCss(root, sheets, ratio) {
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
        const list = selectors(rule.selectorText).flatMap(unwrap)
          .map(s => simplify(root, s))
          .filter(s => matches(root, s))
        if (!list.length) continue
        // In the project the stage fills the window, so sizes taken from the window grow to match.
        let css = rule.style.cssText
        if (!list.some(s => s.includes('dialog'))) css = css.replace(/\b([\d.]+)([dsl]?v([wh]))\b/g,
          (_, size, unit, side) => +(size * ratio[side]).toFixed(1) + unit)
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
