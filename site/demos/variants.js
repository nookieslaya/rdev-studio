import { colors, deck } from '../catalog.js'
import gl from '../../effects/gl.js?raw'
import surface from '../../effects/surface.js?raw'
import { mountScene } from './scenes.js'
import { content, example } from '../example.js'
import layout from '../../effects/layout.js?raw'
import gesture from '../../effects/gesture.js?raw'
import sharedInterface from '../../effects/interface.js?raw'
import motion from '../../effects/motion.js?raw'
import letters from '../../effects/letters.js?raw'
import button from '../../effects/button.js?raw'
const sources = import.meta.glob(
  '../../effects/{tabs,menu,drawer,dialog,tooltip,toast,switch,progress,transition,roll,shine,press-button,burst,hold,submit,segment,morph,trace,pointer,tug,glimpse,trail,peek,wake,toss,roam,sideways,sidebar,bento,chapters,expand,curtain,squish,canopy,spill,reveal,pile,split,fold,drift,fluid,beams,badge,arc,rotor,bubble,contour,warp,swell,ticker,dock,orbit,dots,aurora,assemble,cipher,counter,stack}/*.{js,css}',
  {
    query: '?raw',
    import: 'default',
    eager: true,
  },
)
const speed = ['speed', 'Speed', 0, 4, 0.1]
const strength = ['strength', 'Strength', 0, 1, 0.05]
const duration = ['duration', 'Duration (ms)', 100, 4000, 50]
const palette = [
  ['--from', 'First color', 'color'],
  ['--to', 'Second color', 'color'],
]
const accent = ['--accent', 'Accent', 'color']
const color = ['--color', 'Color', 'color']
const demos = {
  tabs: [[["selected", "Selected", 0, 2, 1], ["--gap", "Gap", 0, 60, 1], ["--edge", "Edge", "color"], ["--color", "Color", "color"]], {"Tabs": [0, 20, "#888888", "#234f42"]}],
  menu: [[["align", "Align", {"start": "Start", "end": "End"}], ["--paper", "Paper", "color"], ["--ink", "Ink", "color"], ["--edge", "Edge", "color"], ["--danger", "Danger", "color"]], {"Menu": ["end", "#ffffff", "#000000", "#888888", "#c43c27"]}],
  drawer: [[["side", "Side", {"left": "Left", "right": "Right", "bottom": "Bottom"}], ["--width", "Width", 200, 800, 10], ["--paper", "Paper", "color"], ["--ink", "Ink", "color"], ["--veil", "Veil", "color"]], {"Drawer": ["right", 420, "#ffffff", "#000000", "#091511"]}],
  'dialog': [[["duration", "Duration (ms)", 0, 1200, 10], ["--veil", "Backdrop", "color"]], {"Dialog": [310, "#111827"]}],
  'tooltip': [[["delay", "Delay (ms)", 0, 2000, 10], ["--paper", "Background", "color"], ["--ink", "Text", "color"]], {"Tooltip": [360, "#172223", "#ffffff"]}],
  'toast': [[["duration", "Duration (ms)", 1500, 60000, 10], ["--paper", "Background", "color"], ["--ink", "Text", "color"]], {"Toast": [6000, "#182021", "#ffffff"]}],
  'switch': [[["duration", "Duration (ms)", 0, 900, 10], ["--on", "On", "color"], ["--off", "Off", "color"]], {"Switch": [330, "#234f42", "#687374"]}],
  'progress': [[["duration", "Duration (ms)", 0, 1500, 10], ["--fill", "Fill", "color"], ["--done", "Finished", "color"]], {"Progress": [320, "#de5228", "#00835a"]}],
  'transition': [[["duration", "Duration (ms)", 0, 1000, 10], ["--rise", "Rise", 0, 60, 1]], {"Transition": [300, 14]}],
  'roll': [[["--roll-focus", "Focus", "color"]], {"Roll": ["#ffbd66"]}],
  'shine': [[["--shine", "Shine", "color"]], {"Shine": ["#ffeab5"]}],
  'press-button': [[["--ring", "Ring", "color"]], {"Press": ["#8054de"]}],
  'burst': [[["shape", "Shape", {"spark": "Spark", "star": "Star", "dot": "Dot"}], ["--burst", "Burst", "color"], ["--spark", "Spark", "color"]], {"Burst": ["star", "#e94254", "#f6ad21"]}],
  'hold': [[["duration", "Duration (ms)", 400, 10000, 100], ["--fill", "Fill", "color"], ["--confirmed", "Confirmed", "color"]], {"Hold": ["1300", "#ffffff", "#155843"]}],
  'submit': [[["--mark", "Mark", "color"], ["--error", "Error", "color"]], {"Submit": ["#ffffff", "#b42140"]}],
  'segment': [[["--track", "Track", "color"], ["--pill", "Pill", "color"], ["--selected", "Selected", "color"]], {"Segment": ["#e4e6f4", "#5045cb", "#ffffff"]}],
  'morph': [[["icon", "Icon", {"menu": "Menu", "play": "Play", "plus": "Plus"}], ["--morph-focus", "Focus", "color"]], {"Morph": ["play", "#c4a8ff"]}],
  'trace': [[["--trace", "Trace", "color"]], {"Trace": ["#aa70ff"]}],
  pointer: [[["--label-bg", "Label background", "color"]], {"Pointer": ["#ff6036"]}],
  tug: [[["strength", "Strength", 0, 1, 0.01], ["reach", "Reach", 1, 300, 1], ["max-pull", "Max pull", 0, 100, 1], ["--fill", "Fill", "text"], ["--border", "Border", "text"]], {"Tug": ["0.35", "90", "7", "transparent", "1px solid"]}],
  glimpse: [[["--focus", "Focus outline", "color"]], {"Glimpse": ["#943619"]}],
  trail: [[["--focus", "Focus outline", "color"]], {"Trail": ["#181307"]}],
  peek: [[["--focus", "Focus outline", "color"], ["label", "Label", "text"]], {"Peek": ["#ffffff", "Switch between day and night"]}],
  wake: [[["strength", "Strength", 0, 1, 0.01], ["calm", "Calm", 0, 1, 0.01]], {"Wake": ["0.65", "0.45"]}],
  toss: [[["--focus", "Focus outline", "color"]], {"Toss": ["#000000"]}],
  roam: [[["--focus", "Focus outline", "color"]], {"Roam": ["#ffffff"]}],
  sideways: [[["breakpoint", "Breakpoint", 480, 1600, 10]], {"Sideways": [800]}],
  sidebar: [[["breakpoint", "Breakpoint", 480, 1600, 10], ["rail", "Rail", "checkbox"], ["duration", "Duration", 0, 2000, 10], ["--width", "Width", 140, 400, 1], ["--rail-width", "Rail width", 48, 140, 1], ["--highlight", "Highlight", "color"], ["open-label", "Open label", "text"], ["close-label", "Close label", "text"], ["collapse-label", "Collapse label", "text"], ["expand-label", "Expand label", "text"]], {"Sidebar": [800, false, 290, 220, 68, "#dbeafe", "Open menu", "Close menu", "Collapse menu", "Expand menu"]}],
  bento: [[["duration", "Duration", 0, 2000, 10], ["open", "Open", -1, 4, 1], ["--span", "Span", 1, 2, 1], ["--open-span", "Open span", 1, 2, 1]], {"Bento": [480, -1, 1, 2]}],
  chapters: [[["wipe", "Wipe", 0.1, 1, 0.01]], {"Chapters": [0.42]}],
  expand: [[["radius", "Radius", 0, 200, 1]], {"Expand": [32]}],
  curtain: [[["offset", "Offset", 0, 300, 1]], {"Curtain": [0]}],
  squish: [[["amount", "Amount", 0.15, 0.6, 0.01], ["size", "Size", 0.4, 2, 0.05], ["thickness", "Thickness", 0.3, 3, 0.1], ["mix", "Mix", "checkbox"], ["still", "Still", "checkbox"], ["--oil", "Oil", "color"], ["--a", "Color 1", "color"], ["--b", "Color 2", "color"], ["--c", "Color 3", "color"]], {"Squish": [0.32, 1, 1, false, false, "#ffefb5", "#3445bb", "#ed3164", "#3445bb"]}],
  canopy: [[["label", "Label", "text"], ["still", "Still", "checkbox"], ["--width", "Width", 320, 1200, 10], ["--background", "Background", "color"], ["--ink", "Ink", "color"], ["--top-ink", "Top ink", "color"]], {"Norda": ["Menu", false, 780.0, "#ffffff", "#111111", "#ffffff"]}],
  spill: [[["--color", "Color", "color"], ["--ink", "Ink", "color"], ["--shift", "Shift", 0, 30, 1], ["--rdev-duration", "Duration (ms)", 100, 2000, 50]], {"Norda": ["#ffffff", "#041614", 5.0, 550.0]}],
  reveal: [[["effect", "Effect", {"rise": "Rise", "wipe": "Wipe", "focus": "Focus", "deal": "Deal"}], ["duration", "Duration", 100, 3000, 50], ["stagger", "Stagger", 0, 500, 10], ["distance", "Distance", 0, 160, 1]], {"Rise": ["rise", 900.0, 90.0, 56.0], "Wipe": ["wipe", 900.0, 90.0, 56.0], "Focus": ["focus", 900.0, 90.0, 56.0], "Deal": ["deal", 900.0, 90.0, 56.0]}],
  pile: [[["--top", "Top", 0, 160, 1], ["--step", "Step", 0, 40, 1], ["scale", "Scale", 0, 1, 0.005], ["--shade", "Shade", 0, 1, 0.005]], {"Norda": [92.0, 14.0, 0.045, 0.22]}],
  split: [[["value", "Value", 0, 100, 1], ["bend", "Bend", 0, 1, 0.005], ["label", "Label", "text"], ["--line", "Line", "color"], ["--ink", "Ink", "color"]], {"Norda": [50.0, 1.0, "Compare", "#ffffff", "#10211f"]}],
  fold: [[["multiple", "Multiple", "checkbox"], ["speed", "Speed", 0.5, 2, 0.1]], {"Norda": [false, 1.0]}],
  drift: [[["--zoom", "Zoom", 0, 1, 0.005]], {"Norda": [0.08]}],
  fluid: [
    [
      strength,
      ['swirl', 'Swirl', 0, 1, 0.05],
      ['fade', 'Fade', 0, 1, 0.05],
      speed,
      ['--from', 'First color', 'color'],
      ['--to', 'Second color', 'color'],
      ['--ground', 'Background', 'color'],
    ],
    {
      Ink: [0.85, 0.7, 0.65, 1, '#5141ea', '#ee308f', '#100a32'],
      Neon: [1, 1, 0.8, 1.5, '#00a697', '#ac29ff', '#080825'],
      Mist: [0.5, 0.3, 0.35, 0.5, '#547189', '#9974af', '#1b2944'],
    },
  ],
  beams: [
    [
      ['origin', 'Origin', { top: 'Top', 'top-left': 'Top left', 'top-right': 'Top right' }],
      ['spread', 'Spread', 0.1, 2, 0.05],
      ['length', 'Reach', 0.1, 3, 0.1],
      speed,
      strength,
      color,
      accent,
    ],
    {
      Forest: ['top-left', 0.85, 1, 1, 0.8, '#afffd1', '#ffe4a3'],
      Stage: ['top', 0.65, 1.5, 1.5, 1, '#bd80ff', '#479cff'],
      Depth: ['top-right', 1.25, 1.2, 0.6, 0.75, '#008aff', '#75ffe1'],
    },
  ],
  badge: [
    [
      ['length', 'Length (px)', 60, 210, 5],
      ['gravity', 'Gravity', 400, 4000, 100],
      ['damping', 'Damping', 0.005, 0.05, 0.001],
      ['--strap', 'Strap', 'color'],
      ['--ink', 'Print', 'color'],
    ],
    {
      Conference: [145, 1800, 0.015, '#4433dd', '#ffffff'],
      Light: [185, 700, 0.009, '#b0ff64', '#142920'],
      Heavy: [100, 3500, 0.03, '#181821', '#ff875b'],
    },
  ],
  arc: [
    [
      ['bend', 'Bend', -1, 1, 0.05],
      ['gap', 'Gap (px)', 0, 70, 1],
      ['autoplay', 'Autoplay (s)', 0, 10, 0.5],
    ],
    { Arch: [0.55, 16, 0], Valley: [-0.6, 22, 3], Straight: [0, 10, 0] },
  ],
  rotor: [
    [
      ['effect', 'Motion', { roll: 'Roll', slide: 'Slide', flip: 'Flip', blur: 'Blur' }],
      ['interval', 'Interval (ms)', 500, 5000, 100],
      ['stagger', 'Letter delay (ms)', 0, 100, 1],
      ['duration', 'Duration (ms)', 100, 1500, 10],
      ['--background', 'Word background', 'color'],
    ],
    {
      Roll: ['roll', 2400, 26, 550, '#d7ff70'],
      Slide: ['slide', 2000, 18, 420, '#a9d8ff'],
      Flip: ['flip', 2200, 35, 600, '#ffb297'],
      Blur: ['blur', 1800, 20, 800, '#ddbaff'],
    },
  ],
  bubble: [
    [
      ['goo', 'Goo', 0, 1, 0.05],
      ['duration', 'Duration (ms)', 100, 1500, 10],
      color,
      ['--ink', 'Text', 'color'],
      ['--background', 'Background', 'color'],
    ],
    {
      Drop: [0.75, 550, '#a5c1ff', '#111237', '#eef2ff'],
      Spring: [1, 700, '#fea77e', '#341610', '#fff1e8'],
      Calm: [0.3, 920, '#8beac6', '#103224', '#e5faf3'],
    },
  ],
  contour: [
    [['density', 'Density', 2, 14, 1], speed, strength, ['--line', 'Lines', 'color'], accent],
    {
      Map: [7, 1, 0.85, '#577965', '#cf672d'],
      Night: [9, 0.6, 1, '#426e98', '#72eed9'],
      Chalk: [5, 0.4, 0.7, '#c7cbbb', '#fff3b7'],
    },
  ],
  warp: [
    [
      speed,
      ['count', 'Stars', 100, 1800, 50],
      strength,
      ['direction', 'Direction', { forward: 'Forward', down: 'Down' }],
      color,
      accent,
    ],
    {
      Drift: [0.7, 750, 0.55, 'forward', '#d7ecff', '#9184ff'],
      Journey: [2.5, 1200, 1, 'forward', '#7acfff', '#ff865e'],
      Snow: [0.5, 500, 0.15, 'down', '#ffffff', '#badaff'],
    },
  ],
  swell: [
    [
      ['radius', 'Radius', 25, 240, 5],
      ['from', 'Starting weight', 300, 900, 50],
      ['to', 'Ending weight', 300, 900, 50],
    ],
    { Gentle: [110, 350, 650], Bold: [170, 300, 900], Reverse: [130, 900, 300] },
  ],
  ticker: [
    [
      ['speed', 'Speed (px/s)', -200, 200, 5],
      ['boost', 'Scroll boost', 0, 1, 0.05],
      ['--gap', 'Gap (px)', 5, 90, 1],
      ['--fade', 'Fade (%)', 0, 30, 1],
    ],
    { Calm: [40, 0.45, 32, 8], Fast: [130, 1, 50, 12], 'To the right': [-65, 0.7, 24, 4] },
  ],
  dock: [
    [
      ['size', 'Size (px)', 48, 128, 2],
      ['reach', 'Reach (px)', 40, 320, 5],
      ['--item', 'Icon background', 'color'],
      ['none', 'No background', 'checkbox'],
      ['--item-radius', 'Corner radius (%)', 0, 50, 1],
      ['--bar', 'Bar background', 'color'],
    ],
    { Colorful: [72, 200], Classic: [72, 200], Large: [96, 220], Focused: [72, 110] },
  ],
  orbit: [
    [
      ['speed', 'Speed (px/s)', 0, 450, 5],
      ['length', 'Length', 0.05, 1, 0.05],
      ['count', 'Lights', 1, 3, 1],
      color,
      ['--width', 'Width (px)', 1, 6, 0.5],
    ],
    {
      Calm: [120, 0.35, 1, '#81eaff', 2],
      'Two lights': [180, 0.25, 2, '#d59cff', 2],
      Neon: [315, 0.3, 3, '#bfff67', 3],
    },
  ],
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

  document.querySelector('.stage').classList.add('flow-stage')
  document.querySelector('.stage').style.background = stage
  const secondary = mountScene(name, el)
  const art = document.querySelector('#art')
  if (art) {
    if (name === 'stack') el.innerHTML = deck
    else if (category === 'text') el.textContent = content[name][0]
    art.replaceWith(el)
  }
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
    if (category !== 'buttons' && !key.startsWith('--rdev-')) key = key.replace('--', '--' + name + '-')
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
    const input = add(select ? add(label, 'rdev-select-motion') : label, select ? 'select' : 'input')
    input.name = key
    input.setAttribute('aria-label', title)
    if (select) {
      for (const [value, text] of Object.entries(type)) input.add(new Option(text, value))
    } else if (range) Object.assign(input, { type: 'range', min: type, max, step })
    else if (type === 'number') Object.assign(input, { type, min: 0, max: 99999999, step: 'any' })
    else input.type = type
    function apply() {
      if (type === 'checkbox' && key !== 'none') {
        el.toggleAttribute(key, input.checked)
        if (input.checked) values.set(key, '')
        else values.delete(key)
        return
      }
      if (key === 'none') {
        const color = panel.querySelector('[name="--dock-item"]')
        color.disabled = input.checked
        values.set('--dock-item', input.checked ? 'none' : color.value)
        el.style.setProperty('--dock-item', values.get('--dock-item'))
        return
      }
      const unit =
        key === '--rdev-duration' ? 'ms' :
        ['--transition-rise','--spill-shift','--pile-top','--pile-step'].includes(key) ? 'px' :
        key.endsWith('-fade') || key.endsWith('-radius')
          ? '%'
          : key.endsWith('-width') || key.endsWith('-gap')
            ? 'px'
            : key === '--dock-bar'
              ? '38'
              : ''
      const value = input.value + (['--dialog-veil','--drawer-veil'].includes(key) ? '88' : ['--tabs-edge','--menu-edge'].includes(key) ? '55' : unit)
      values.set(key, value)
      if (output) {
        output.value = input.value
        input.style.setProperty('--fill', (100 * (input.value - input.min)) / (input.max - input.min) + '%')
      }
      if (key.startsWith('--')) el.style.setProperty(key, value)
      else if (el.getAttribute(key) !== input.value) {
        el.setAttribute(key, input.value)
        if ((category === 'buttons' || name === 'tabs') && el.matches(':defined')) el.replaceWith(el)
      }
      if (name === 'tug') {
        for (const tug of el.closest('.study').querySelectorAll('nav rdev-tug')) {
          if (key.startsWith('--')) tug.style.setProperty(key, value)
          else tug.setAttribute(key, value)
        }
      }
      if (secondary) {
        if (key.startsWith('--')) secondary.style.setProperty(key, value)
        else secondary.setAttribute(key, key === 'speed' ? -value : value)
      }
    }
    input.oninput = () => {
      if (key === '--dock-item' || key === 'none') colorful(false)
      mark(null)
      apply()
      if (name === 'reveal') replay()
    }
    return (value) => {
      if (type === 'checkbox') input.checked = value
      else input.value = value
      apply()
    }
  })
  function colorful(on) {
    values.set('colorful', on)
    el.toggleAttribute('data-colorful', on)
    Array.from(el.children).forEach((icon, i) => icon.style.setProperty('--dock-item', on ? colors[i] : ''))
  }
  for (const [title, values] of Object.entries(presets)) {
    const btn = add(group, 'button', title)
    btn.onclick = () => {
      mark(btn)
      if (name === 'contour') el.dataset.theme = title
      if (name === 'dock') colorful(title === 'Colorful')
      const settings = name === 'dock' ? [...values, '#3979ee', false, 26, '#ffffff'] : values
      controls.forEach((set, i) => set(settings[i]))
      if (name === 'reveal' && el.play) replay()
    }
  }
  function replay() {
    el.parentElement.scrollTop = el.offsetHeight
    el.play()
  }
  group.firstChild.click()
  if (name === 'bento' || name === 'sidebar') el.addEventListener('change', event => {
    if (event.target !== el || !event.detail) return
    const input = panel.querySelector(name === 'bento' ? '[name=open]' : '[name=rail]')
    if (name === 'bento') input.value = event.detail.index
    else input.checked = event.detail.rail
    input.oninput()
  })
  if (['reveal', 'rotor', 'swell', 'counter', 'assemble', 'cipher'].includes(name)) {
    const actions = add(panel, 'div', '', 'variant-actions')
    add(actions, 'button', name === 'rotor' ? 'Next word' : 'Replay').onclick = name === 'reveal' ? replay : () => el.play()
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
  if (['tabs','menu','drawer','dialog','tooltip','toast','switch','progress','transition'].includes(name)) files['interface.js'] = sharedInterface
  if (category === 'buttons') files['button.js'] = button
  if (name === 'squish') files['simulation.js'] = sources['../../effects/squish/simulation.js']
  if (files[name + '.js']?.includes('../layout.js')) files['layout.js'] = layout
  if (files[name + '.js']?.includes('../gesture.js')) files['gesture.js'] = gesture
  if ((category === 'buttons' || files['gesture.js']) ? files[name + '.js'].includes('../motion.js') : !['canopy','drift','spill'].includes(name)) files['motion.js'] = motion
  if (['fluid', 'beams'].includes(name)) files['gl.js'] = gl
  if (['fluid', 'beams', 'contour', 'warp', 'orbit'].includes(name)) files['surface.js'] = surface
  if (category === 'text' && name !== 'ticker') files['letters.js'] = letters
  return files
}
