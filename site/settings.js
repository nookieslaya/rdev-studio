import {openButton} from './stackblitz.js'
import {connectCopy} from './copy.js'
import {properties} from './props.js'
import {command} from './effect-guide.js'
import {installCommand} from './command.js'
import {example, isSlot} from './example.js'
import {examples} from './examples.js'
import {codeLines, languageOf} from './highlight.js'
import {templateFiles} from './demos/templates.js'

// The table under the preview, and the Code tab: the only place that shows code.
export function connectSettings(section, card, effect, files) {
  const key = effect.slug
  const isPart = row => row[0].startsWith('::part(')
  const code = card.querySelector('pre code')
  const complete = ['preset', 'hero'].includes(key)
  const technologies = complete ? ['HTML','React'] : ['HTML','React','Vue','Svelte']
  const tabNames = [...technologies, 'Source']
  let technology = technologies[0]
  try { technology = technologies.find(name => name === localStorage.getItem('rdev-technology')) ?? technology } catch {}

  const write = name => complete ? templateFiles(key, section.panelValues)[name === 'HTML' ? 'Usage' : 'React']
    : example(key, name, section.panelValues).map(([line]) => line).join('\n')
  // Effects without a short example export their preview, which has no Vue or Svelte version.
  const opens = name => technologies.includes(name) && (key in examples || ['HTML','React'].includes(name))
  const openCode = name => key in examples ? write(name) : null

  const source = card.querySelector('select')
  source.append(...Object.keys(files).filter(name => !['Usage', 'React'].includes(name)).map(name => new Option(name)))
  function render() {
    const own = technology === 'Source'
    const file = own ? source.value : {HTML:'index.html', React:'Example.jsx', Vue:'Example.vue', Svelte:'Example.svelte'}[technology]
    code.replaceChildren(...codeLines(own ? files[file] : write(technology), languageOf(file)))
  }
  source.onchange = render

  const text = value => Object.assign(document.createElement('code'), {textContent:value})
  for (const row of properties[key]) {
    const [name, react, values, fallback, description] = row
    const line = section.querySelector('tbody').insertRow()
    const heading = document.createElement('th')
    heading.scope = 'row'
    heading.append(text(name))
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
  const main = openButton(effect, () => opens(technology) ? technology : 'HTML', openCode)
  document.querySelector('.panel-head').append(main)
  card.classList.add('reference')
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
  const pre = code.parentElement
  function select(index) {
    technology = tabNames[index]
    const own = technology === 'Source'
    install.hidden = head.querySelector('#scope').hidden = own
    source.hidden = !own
    main.refresh()
    if (!own) try { localStorage.setItem('rdev-technology', technology) } catch {}
    views[index].append(install, pre)
    pre.removeAttribute('role')
    pre.removeAttribute('tabindex')
    render()
  }
  tabs.onchange = event => select(event.detail.selected)
  head.before(tabs)
  const copy = head.querySelector('.copy-example')
  const wrap = document.createElement('rdev-press-button')
  wrap.append(copy)
  head.append(wrap)
  connectCopy(copy, code)
  section.addEventListener('settingschange', render)
  select(technologies.indexOf(technology))
}
