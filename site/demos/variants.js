import { deck } from '../catalog.js'
import { content, example } from '../example.js'
import motion from '../../effects/motion.js?raw'
import letters from '../../effects/letters.js?raw'
const sources = import.meta.glob('../../effects/{dots,aurora,assemble,cipher,counter,stack}/*.{js,css}', {
  query: '?raw',
  import: 'default',
  eager: true,
})
const speed = ['speed', 'Speed', 0, 4, 0.1]
const strength = ['strength', 'Strength', 0, 1, 0.05]
const duration = ['duration', 'Duration (ms)', 100, 4000, 50]
const palette = [
  ['--from', 'First color', 'color'],
  ['--to', 'Second color', 'color'],
]
const demos = {
  dots: [
    [
      ['pattern', 'Pattern', { swell: 'Waves', rings: 'Rings', fronts: 'Fronts', still: 'Still' }],
      ['spacing', 'Spacing', 12, 44, 1],
      ['size', 'Radius', 1, 7, 0.5],
      speed,
      strength,
      ...palette,
    ],
    {
      'Gentle wave': ['swell', 21, 3, 0.7, 0.65, '#243964', '#9cc4ff'],
      Rings: ['rings', 16, 3, 1.3, 0.95, '#452032', '#ff7a4d'],
      Rain: ['fronts', 13, 2, 2.7, 0.8, '#143050', '#50efd6'],
      Quiet: ['still', 30, 3, 0, 0.9, '#7387af', '#e8f2ff'],
    },
  ],
  aurora: [
    [
      speed,
      ['height', 'Height', 0.1, 3, 0.1],
      ['level', 'Level', -0.3, 0.6, 0.05],
      ['strength', 'Strength', 0, 2, 0.05],
      ...palette,
    ],
    {
      Midnight: [0.8, 1.2, 0, 1.1, '#52ffc9', '#9955ff'],
      Dawn: [1.2, 0.9, 0, 1.3, '#ff6163', '#ffce63'],
      Ice: [0.5, 1.6, 0, 1, '#64ffff', '#255bff'],
    },
  ],
  assemble: [
    [
      ['from', 'Entrance', { rise: 'Rise', scatter: 'Scatter', fold: 'Fold', focus: 'Focus' }],
      duration,
      ['stagger', 'Stagger (ms)', 0, 200, 5],
    ],
    {
      Rise: ['rise', 750, 50],
      Scatter: ['scatter', 1100, 35],
      Fold: ['fold', 850, 60],
      Focus: ['focus', 1200, 40],
    },
  ],
  cipher: [
    [['charset', 'Characters', { letters: 'Letters', digits: 'Digits', blocks: 'Blocks' }], duration],
    { Letters: ['letters', 1500], Digits: ['digits', 1050], Blocks: ['blocks', 1900] },
  ],
  counter: [
    [
      ['value', 'Value', 'number'],
      ['prefix', 'Prefix', { '': 'None', $: '$', '★ ': '★' }],
      ['suffix', 'Suffix', { '': 'None', '%': '%', '+': '+' }],
      ['decimals', 'Decimals', 0, 2, 1],
      duration,
    ],
    {
      Revenue: [24860, '$', '', 0, 1600],
      Percent: [87.5, '', '%', 1, 1200],
      Stars: [4250, '★ ', '', 0, 1900],
    },
  ],
  stack: [
    [
      ['spread', 'Spread', 0, 18, 1],
      ['rotation', 'Rotation (°)', 0, 15, 1],
    ],
    { Scattered: [16, 7], Fan: [5, 14], Aligned: [3, 0] },
  ],
}

function add(parent, tag, text = '', cls = '') {
  const node = document.createElement(tag)
  node.textContent = text
  node.className = cls
  parent.append(node)
  return node
}
export const variantNames = Object.keys(demos)

export function initVariantDemo({ slug: name, title, category, blurb, stage }) {
  const [fields, presets] = demos[name]
  const el = document.createElement('rdev-' + name)
  document.title = title + ' · rdev/studio'
  document.querySelector('.crumb strong').textContent = document.querySelector('h1').textContent = title
  document.querySelector('.component-tag').textContent = '<rdev-' + name + '>'
  document.querySelector('.intro p').textContent = blurb + '.'
  document.querySelector('.hint span').textContent =
    category === 'backgrounds'
      ? 'Move the pointer or tap the background'
      : name === 'stack'
        ? 'Swipe, click or use the arrow keys'
        : name === 'cipher'
          ? 'Move over the letters or tap to decode again'
          : 'Press Replay to see the motion again'
  if (name === 'stack') el.innerHTML = deck
  else if (category === 'text') el.textContent = content[name][0]
  document.querySelector('.stage').classList.add('flow-stage')
  document.querySelector('.stage').style.background = stage
  document.querySelector('#art').replaceWith(el)
  const panel = document.querySelector('.settings'),
    reset = panel.querySelector('#reset')
  panel.replaceChildren()
  const values = new Map()
  const group = add(panel, 'div', '', 'variants')
  group.setAttribute('role', 'group')
  group.setAttribute('aria-label', 'Variants')
  const mark = (selected) => {
    for (const btn of group.children) btn.setAttribute('aria-pressed', String(btn === selected))
  }
  const controls = fields.map(([key, title, type, max, step]) => {
    key = key.replace('--', '--' + name + '-')
    const select = typeof type === 'object'
    const range = typeof type === 'number'
    const label = add(
      panel,
      'label',
      '',
      range ? 'range' : type === 'color' ? 'light-color' : 'variant-field',
    )
    const caption = add(label, 'span', title)
    const output = range ? add(caption, 'output') : null
    const input = add(label, select ? 'select' : 'input')
    input.name = key
    input.setAttribute('aria-label', title)
    if (select) {
      for (const [value, text] of Object.entries(type)) input.add(new Option(text, value))
    } else if (range) Object.assign(input, { type: 'range', min: type, max, step })
    else if (type === 'number') Object.assign(input, { type, min: 0, max: 99999999, step: 'any' })
    else input.type = type
    function apply() {
      values.set(key, input.value)
      if (output) {
        output.value = input.value
        input.style.setProperty('--fill', (100 * (input.value - input.min)) / (input.max - input.min) + '%')
      }
      if (key.startsWith('--')) el.style.setProperty(key, input.value)
      else if (el.getAttribute(key) !== input.value) el.setAttribute(key, input.value)
    }
    input.oninput = () => {
      mark(null)
      apply()
    }
    return (value) => {
      input.value = value
      apply()
    }
  })
  for (const [title, values] of Object.entries(presets)) {
    const btn = add(group, 'button', title)
    btn.onclick = () => {
      mark(btn)
      controls.forEach((set, i) => set(values[i]))
    }
  }
  group.firstChild.click()
  if (['counter', 'assemble', 'cipher'].includes(name)) {
    const actions = add(panel, 'div', '', 'variant-actions')
    add(actions, 'button', 'Replay').onclick = () => el.play()
    if (name === 'counter')
      add(actions, 'button', 'Random number').onclick = () => {
        mark(null)
        controls[0](Math.round(Math.random() * (el.getAttribute('suffix') === '%' ? 100 : 99999)))
      }
  }

  panel.append(reset)
  reset.onclick = () => group.firstChild.click()
  const code = (language) =>
    example(name, language, values)
      .map(([line]) => line)
      .join('\n')
  const files = {
    get Usage() {
      return code('HTML')
    },
    get React() {
      return code('React')
    },
  }
  for (const ext of ['js', 'css'])
    files[name + '.' + ext] = sources['../../effects/' + name + '/' + name + '.' + ext]
  files['motion.js'] = motion
  if (category === 'text') files['letters.js'] = letters
  return files
}
