import projects from './riftroom-projects.json'
import './look.css'
import './header.css'
import {connectHeader} from './header.js'
import {drawIcons} from './icons.js'
import '../elements/tabs.js'
import '../elements/menu.js'
import '../elements/drawer.js'
import '../elements/canopy.js'
import '../elements/press-button.js'
import '../elements/roll.js'
import '../elements/shine.js'
import '../elements/spill.js'
import '../elements/hold.js'
import '../elements/submit.js'
import '../elements/segment.js'
import '../elements/dialog.js'
import '../elements/toast.js'
import '../elements/tooltip.js'
import '../elements/progress.js'
import '../elements/switch.js'
import '../elements/fold.js'
import '../elements/select-motion.js'
import '../elements/check-trace.js'

import {connectCopy} from './copy.js'
import {files} from './riftroom-files.js'
import {highlight, languageOf} from './highlight.js'

const header = document.querySelector('header')
const toolbar = document.querySelector('.theme-toolbar')
const bars = new ResizeObserver(() => {
  const style = document.documentElement.style
  style.setProperty('--header-height', header.offsetHeight + 'px')
  style.setProperty('--toolbar-height', toolbar.offsetHeight + 'px')
})
bars.observe(header)
bars.observe(toolbar)
drawIcons(header)
drawIcons(document.querySelector('.palette'))
connectHeader('themes')
for (const control of header.querySelectorAll('button, .download')) {
  const press = document.createElement('rdev-press-button')
  control.replaceWith(press)
  press.append(control)
}

// The code dialog: one file at a time, highlighted, with a copy button.
const editor = document.querySelector('#codebox .editor')
const code = editor.querySelector('code')
const tabs = editor.querySelector('rdev-segment')
const show = () => {
  const name = tabs.querySelector('[aria-pressed=true]').value
  highlight(code, files[name], name === 'Terminal' ? 'command' : languageOf(name))
}
tabs.addEventListener('change', show)
show()
connectCopy(editor.querySelector('[data-copy]'), code)

const root = document.querySelector('.riftroom')
const accent = document.querySelector('#accent')
const mode = toolbar.querySelector('rdev-segment')
const key = 'riftroom.preview.'
function remember() {
  root.dataset.accent = accent.value
  root.dataset.rdevMode = mode.querySelector('[aria-pressed=true]').value.toLowerCase()
  root.querySelectorAll('.panel').forEach((panel, index) => {
    const dark = (root.dataset.rdevMode === 'dark') !== Boolean(index)
    panel.dataset.rdevMode = dark ? 'dark' : 'light'
    panel.querySelector('h2').textContent = dark ? 'Dark' : 'Light'
  })
  try {
    sessionStorage.setItem(key+'look', JSON.stringify([accent.value, root.dataset.rdevMode]))
  } catch { /* The palette still works without storage. */ }
}
try {
  const [color, palette] = JSON.parse(sessionStorage.getItem(key+'look') || '["Pine","light"]')
  accent.value = color
  if (palette === 'dark') mode.querySelector('[value=Dark]').click()
} catch {}
remember()
mode.addEventListener('change', remember)
accent.addEventListener('change', remember)

for (const button of document.querySelectorAll('[data-help]')) {
  button.onclick = () => button.closest('.rdev-card').querySelector('summary').click()
}
for (const panel of root.querySelectorAll('.panel')) {
  const email = panel.querySelector('[type=email]')
  email.oninput = () => {
    email.setAttribute('aria-invalid', String(!email.validity.valid))
    panel.querySelector('.rdev-error').hidden = email.validity.valid
  }
  for (const button of panel.querySelectorAll('[data-demo]')) {
    button.onclick = () => {
      const label = button.getAttribute('aria-label') || button.value
      document.querySelectorAll('.panel rdev-toast').forEach(t => {
        if (!panel.contains(t)) t.style.visibility = 'hidden'
        else t.style.visibility = 'visible'
      })
      panel.querySelector('rdev-toast').show(label ? label+' · Preview' : 'Component preview')
    }
  }
}

const form = document.querySelector('#preferences')
if (form) {
  const toast = document.querySelector('main > rdev-toast')
  const segment = form.querySelector('rdev-segment')
  const fields = [...form.querySelectorAll('input, textarea, select')]
  const storageKey = key+'settings'
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey))
    if (saved) {
      for (const el of fields) el[el.type === 'checkbox' ? 'checked' : 'value'] = saved[el.name]
      for (const b of segment.querySelectorAll('button')) if (b.value === saved.size) b.click()
    }
  } catch { toast.show('Could not read settings') }
  form.querySelector('rdev-submit').action = async () => {
    const values = Object.fromEntries(new FormData(form))
    values.size = segment.querySelector('[aria-pressed=true]').value
    for (const el of fields) if (el.type === 'checkbox') values[el.name] = el.checked
    try { sessionStorage.setItem(storageKey, JSON.stringify(values)) }
    catch (error) {
      toast.show('Could not save in this tab')
      throw error
    }
    toast.show('Settings saved in this tab')
  }
  document.querySelector('rdev-hold').addEventListener('confirm', () => {
    document.querySelector('#account rdev-dialog').dismiss()
    try { sessionStorage.removeItem(storageKey) }
    catch { return toast.show('Could not clear settings') }
    form.reset()
    segment.querySelector('button').click()
    toast.show('Demo settings cleared')
  })
}

const find = selector => root.querySelector(selector)
for (const button of root.querySelectorAll('[data-mode]')) {
  button.onclick = () => mode.querySelector('[aria-pressed=false]').click()
}
const rows = [...root.querySelectorAll('.app .project')]
function filter() {
  if (!rows.length) return
  const status = find('[name=app]:checked').value
  for (const row of rows) {
    row.hidden = (status !== 'All' && status !== projects[row.dataset.id][3]) ||
      (find('.fav').checked && !row.hasAttribute('data-favorite')) ||
      (!find('.archived').checked && row.hasAttribute('data-archived'))
  }
  const total = rows.filter(r => !r.hidden).length
  find('#count').textContent = total ? total+' of '+rows.length : 'No matches'
}
if (rows.length) {
  rows[0].toggleAttribute('data-favorite',true)
  find('.filters').onchange = filter
  filter()
}
root.querySelectorAll('rdev-drawer[data-id], .project').forEach(row => {
  const [title,client,photo,status] = projects[row.dataset.id]
  const drawer = row.closest('rdev-drawer')
  const trigger = row.querySelector('[data-open-drawer]')
  const sample = row.querySelector('[data-archive]')
  if (sample) sample.onclick = () => row.querySelector('[data-danger]').click()
  trigger.onclick = () => {
    drawer.querySelector('article').innerHTML = '<img alt="" src="/photos/'+photo+'.webp"><h2>'+title+'</h2><p>'+client+' · '+status+'</p><p>'+(42+6*Number(row.dataset.id))+' frames · Digital delivery</p>'
  }
  row.querySelector('[data-details]').onclick = () => trigger.click()
  for (const [action,attr,yes,no] of [['star','favorite','Added to favorites','Removed from favorites'],['danger','archived','Archived','Restored']]) {
    const button = row.querySelector('[data-'+action+']')
    button.onclick = () => {
      const active = row.toggleAttribute('data-'+attr)
      if (action === 'danger') {
        button.querySelector('span').textContent = active ? 'Restore' : 'Archive'
        if (sample) sample.firstChild.data = active ? 'Restore' : 'Archive'
      }
      filter()
      if (row.hidden) find('[name=app]:checked').focus()
      const toast = (row.closest('.panel') || find('main')).querySelector(':scope > rdev-toast')
      toast.show(title+' · '+(active ? yes : no))
    }
  }
})
