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
import {installCommand} from './command.js'
import {highlight, languageOf} from './highlight.js'

// The code dialog: one file at a time, highlighted, with a copy button.
const sheet = document.querySelector('.columns')
const part = (name, note) => '<!-- ' + note + ' -->\n' + sheet.querySelector(name).outerHTML.replace(/ data-demo=""| data-size="md"/g, '')
const files = {
  Terminal: installCommand,
  'main.js': "import '@rdev-studio/styles/themes/riftroom.css'\n// Motion elements, only the ones you use.\nimport '@rdev-studio/styles/switch'\nimport '@rdev-studio/styles/segment'",
  'index.html': ['<section data-rdev-theme="riftroom" data-rdev-mode="light" data-accent="Pine">',
    '<!-- Button: data-kind primary, secondary, ghost or danger; data-size sm -->\n<button type="button" class="rdev-button" data-kind="primary">Save</button>',
    part('.rdev-field', 'Field with hint'),
    part('.rdev-badge', 'Badge: data-tone neutral, success, warning or danger'),
    part('.rdev-alert', 'Alert'),
    '<!-- Card -->\n<article class="rdev-card">…</article>',
    '</section>'].join('\n\n')
}
const editor = document.querySelector('#codebox .editor')
const code = editor.querySelector('code')
const tabs = editor.querySelector('rdev-segment')
const show = () => {
  const name = tabs.querySelector('[aria-pressed=true]').value
  highlight(code, files[name], languageOf(name))
}
tabs.addEventListener('change', show)
show()
connectCopy(editor.querySelector('[data-copy]'), code)

const root = document.documentElement
const accent = document.querySelector('#accent')
const mode = document.querySelector('header rdev-segment')
const key = 'riftroom.preview.'
function remember() {
  root.dataset.accent = accent.value
  root.dataset.rdevMode = mode.querySelector('[aria-pressed=true]').value.toLowerCase()
  document.querySelectorAll('.panel').forEach((panel, index) => {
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
for (const panel of document.querySelectorAll('.panel')) {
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
