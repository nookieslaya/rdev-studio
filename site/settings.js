import {openButton} from './stackblitz.js'
import {connectCopy} from './copy.js'
import {properties} from './props.js'
import {example, isFlag, isSlot, sample} from './example.js'
import {codeLines, languageOf} from './highlight.js'

const technologies = ['HTML', 'React', 'Vue', 'Svelte']

export function connectSettings(section, effect) {
  const key = effect.slug
  const isPart = row => row[0].startsWith('::part(')
  const rows = properties[key].filter(row => !isPart(row))
  const code = section.querySelector('pre code')
  const element = document.querySelector(`.stage rdev-${key}`)
  // Templates consist of several elements and have their own ready code in the Code tab.
  const complete = ['preset', 'hero'].includes(key)
  const chosen = new Set()
  const buttons = new Map()
  let technology = technologies[0]
  try { technology = technologies.find(name => name === localStorage.getItem('rdev-technology')) ?? technology } catch {}

  // Form demos keep shared variables on the form around the element.
  function live(row) {
    if (!element) return null
    if (!row[0].startsWith('--') && row[2] !== 'CSS property') return element.getAttribute(row[0])
    return element.style.getPropertyValue(row[0]) || element.closest('form')?.style.getPropertyValue(row[0]) || null
  }
  const settings = () => {
    const fallback = row => key === 'bubble' && row[0] === 'value' ? 'Home' : sample(row)
    const values = new Map(rows.filter(row => chosen.has(row[0])).map(row => [row[0], live(row) ?? fallback(row)]))
    if (element?.hasAttribute('data-colorful')) values.set('colorful', true)
    return values
  }
  function render(focusName) {
    const values = settings()
    const file = {HTML:'index.html', React:'Example.jsx', Vue:'Example.vue', Svelte:'Example.svelte'}[technology]
    const source = example(key, technology, values)
    const lines = codeLines(source.map(([text]) => text).join('\n'), languageOf(file))
    source.forEach(([, name], index) => { if (name && name === focusName) lines[index].classList.add('is-new') })
    code.replaceChildren(...lines)
    section.querySelector('.code-file span').textContent = file
    for (const [name, button] of buttons) button.setAttribute('aria-pressed', chosen.has(name))
  }

  const text = value => Object.assign(document.createElement('code'), {textContent:value})
  for (const row of properties[key]) {
    const [name, react, values, fallback, description] = row
    const line = section.querySelector('tbody').insertRow()
    const heading = document.createElement('th')
    heading.scope = 'row'
    if (isPart(row) || isSlot(row) || complete) heading.append(text(name))
    else {
      const button = document.createElement('button')
      button.type = 'button'
      button.title = 'Add to or remove from the example'
      button.append(text(name))
      button.addEventListener('click', () => {
        chosen.has(name) ? chosen.delete(name) : chosen.add(name)
        render(name)
      })
      buttons.set(name, button)
      heading.append(button)
    }
    const kind = document.createElement('small')
    kind.textContent = isPart(row) ? 'CSS part' : name.startsWith('--') ? 'CSS variable' : isSlot(row) ? (key === 'badge' ? 'content slot' : 'photo attribute') : values === 'CSS property' ? 'CSS' : 'attribute'
    heading.append(kind)
    line.append(heading)
    // Words such as "required" explain the default. Everything else is a literal value.
    const words = /\p{L} \p{L}|^(required|optional|off)$/u.test(fallback)
    const cells = [react ? text(react) : 'style', values, words ? fallback : text(fallback), description]
    cells.forEach((value, index) => {
      const cell = line.insertCell()
      cell.dataset.label = ['React', 'Values', 'Default', 'Description'][index]
      cell.append(value)
    })
  }
  if (complete) {
    section.querySelector('.settings-code').remove()
    section.querySelector('.properties-intro').textContent = 'Set these CSS variables on the outer element. The full HTML and React code is in the Code tab.'
    return
  }

  for (const row of rows) if (!isSlot(row) && live(row) !== null) chosen.add(row[0])
  if (!chosen.size) chosen.add(rows.find(row => !isSlot(row))[0])

  document.querySelector('.panel-head').append(openButton(effect, () => 'HTML', settings))
  const open = openButton(effect, () => technology, settings)
  section.querySelector('.settings-head .copy-example').before(open)
  const list = section.querySelector('.frameworks')
  const panel = section.querySelector('#settings-example')
  const tabs = technologies.map((name, index) => {
    const tab = Object.assign(document.createElement('button'), {type:'button', id:'settings-' + name, textContent:name})
    tab.setAttribute('role', 'tab')
    tab.setAttribute('aria-controls', 'settings-example')
    tab.addEventListener('click', () => select(index))
    tab.addEventListener('keydown', event => {
      const next = {ArrowLeft:index - 1, ArrowRight:index + 1, Home:0, End:technologies.length - 1}[event.key]
      if (next === undefined) return
      event.preventDefault()
      const target = (next + technologies.length) % technologies.length
      select(target)
      tabs[target].focus()
    })
    list.append(tab)
    return tab
  })
  function select(active) {
    technology = technologies[active]
    open.hidden = active > 1
    try { localStorage.setItem('rdev-technology', technology) } catch {}
    tabs.forEach((tab, index) => { tab.setAttribute('aria-selected', index === active); tab.tabIndex = index === active ? 0 : -1 })
    panel.setAttribute('aria-labelledby', tabs[active].id)
    render()
  }
  select(technologies.indexOf(technology))

  const color = rows.find(row => row[0] === `--${key}-color`)
  let previous = color && live(color)
  const observer = new MutationObserver(() => {
    if (color && previous !== live(color)) {
      previous = live(color)
      previous ? chosen.add(color[0]) : chosen.delete(color[0])
    }
    for (const row of rows.filter(isFlag)) live(row) === null ? chosen.delete(row[0]) : chosen.add(row[0])
    render()
  })
  const watched = rows.map(row => row[0]).filter(name => !name.startsWith('--') && !name.includes('"'))
  if (element) observer.observe(element, {attributes:true, attributeFilter:['style', 'data-colorful', ...watched]})
  const form = element?.closest('form')
  if (form) observer.observe(form, {attributes:true, attributeFilter:['style']})

  connectCopy(section.querySelector('.copy-example'), code)
}
