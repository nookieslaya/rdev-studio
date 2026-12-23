import {openButton} from './stackblitz.js'
import {connectCopy} from './copy.js'
import {parts, properties} from './props.js'
import {command, prose} from './effect-guide.js'
import {installCommand} from './command.js'
import {origin} from './routes.js'
import {example, isSlot} from './example.js'
import {examples} from './examples.js'
import {codeLines, languageOf} from './highlight.js'
import {templateFiles} from './demos/templates.js'
import {isSection, writeSection} from './demos/sections.js'
import {isExample} from './catalog.js'

// The table under the preview, and the code block: the only place that shows code.
export function connectSettings(section, card, effect, files) {
  const key = effect.slug
  const isPart = row => row[0].startsWith('::part(')
  const code = card.querySelector('pre code')
  const complete = isExample(effect), ready = isSection(key)
  const technologies = complete && !ready ? ['HTML','React'] : ['HTML','React','Vue','Svelte']
  const tabNames = [...technologies, 'Source']
  let technology = technologies[0]
  try { technology = technologies.find(name => name === localStorage.getItem('rdev-technology')) ?? technology } catch {}

  const write = name => ready ? writeSection(key, name, section.panelValues) : complete ? templateFiles(key, section.panelValues)[name === 'HTML' ? 'Usage' : 'React']
    : example(key, name, section.panelValues).map(([line]) => line).join('\n')
  // Effects without a short example export their preview, which has no Vue or Svelte version.
  const opens = name => technologies.includes(name) && (ready || key in examples || ['HTML','React'].includes(name))
  const openCode = name => ready || key in examples ? write(name) : null

  const source = card.querySelector('select')
  source.append(...Object.keys(files).filter(name => !['Usage', 'React'].includes(name)).map(name => new Option(name)))
  function render() {
    const own = technology === 'Source'
    const file = own ? source.value : {HTML:'index.html', React:'Example.jsx', Vue:'Example.vue', Svelte:'Example.svelte'}[technology]
    code.replaceChildren(...codeLines(own ? files[file] : write(technology), languageOf(file)))
  }
  source.onchange = render

  const text = value => Object.assign(document.createElement('code'), {textContent:value})
  function addRow(name, kind, react, values, fallback, description) {
    const line = section.querySelector('tbody').insertRow()
    const heading = document.createElement('th')
    heading.scope = 'row'
    const small = document.createElement('small')
    small.append(kind)
    if (react && react !== name) small.append(' · React: ', text(react))
    heading.append(text(name), small)
    line.append(heading)
    const about = line.insertCell()
    about.append(prose(document.createElement('span'), description))
    if (values && !['color', 'boolean', 'number', 'text', 'length', 'CSS property', 'attribute present'].includes(values)) {
      about.append(Object.assign(document.createElement('small'), {textContent:values}))
    }
    // Words such as "required" explain the default. Everything else is a literal value.
    const words = !fallback || /\p{L} \p{L}|^(required|optional|off|absent|none)$/u.test(fallback)
    const cell = line.insertCell()
    cell.dataset.label = 'Default'
    if (fallback?.startsWith('#')) cell.append(Object.assign(document.createElement('i'), {style:'--sample:' + fallback}))
    if (fallback) cell.append(words ? fallback : text(fallback))
  }
  for (const row of properties[key]) {
    const [name, react, values, fallback, description] = row
    const kind = isPart(row) ? 'CSS part' : name.startsWith('--') ? 'CSS variable' : isSlot(row) ? (key === 'badge' ? 'content slot' : 'photo attribute') : values === 'CSS property' ? 'CSS' : 'attribute'
    addRow(name, kind, react, values, fallback, description)
  }
  for (const [name, where, fallback, description] of parts[key] ?? []) addRow(name, where, null, null, fallback, description)
  const main = openButton(effect, () => opens(technology) ? technology : 'HTML', openCode)
  const head = card.querySelector('.settings-head')
  const list = head.querySelector('.frameworks')
  const tabs = document.createElement('rdev-tabs')
  tabs.setAttribute('selected', technologies.indexOf(technology))
  tabs.append(list)
  const views = tabNames.map(name => {
    list.append(Object.assign(document.createElement('button'), {textContent:name, id:'settings-' + name}))
    const panel = document.createElement('div')
    tabs.append(panel)
    return panel
  })
  const install = command(installCommand)
  // Source files can also be added to a project with shadcn.
  const add = complete ? null : command(`npx shadcn@latest add ${origin}/r/${key}.json`)
  const pre = code.parentElement
  function select(index) {
    technology = tabNames[index]
    const own = technology === 'Source'
    install.hidden = head.querySelector('#scope').hidden = own
    source.hidden = !own
    if (add) add.hidden = !own
    main.refresh()
    if (!own) try { localStorage.setItem('rdev-technology', technology) } catch {}
    views[index].append(install, ...(add ? [add] : []), pre)
    pre.removeAttribute('role')
    pre.removeAttribute('tabindex')
    render()
  }
  tabs.onchange = event => select(event.detail.selected)
  head.before(tabs)
  const copy = head.querySelector('.copy-example')
  const wrap = document.createElement('rdev-press-button')
  wrap.append(copy)
  head.append(wrap, main)
  connectCopy(copy, code)
  section.addEventListener('settingschange', render)
  select(technologies.indexOf(technology))
}
