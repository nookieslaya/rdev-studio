import { covered, grounded, flapColors, ownedByLook, panels, settingsFor } from './demos/panels.js'

const paths = {
  Undo: 'M9 4 3 10l6 6M3 10h11q7 0 7 9',
  Redo: 'M15 4l6 6-6 6M21 10H10q-7 0-7 9',
  Lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',
  Content: 'M4 5h16M12 5v14M8 19h8',
  Motion: 'M2 12h5l3-9 4 18 3-9h5',
  Shape: 'M3 5h18v14H3z M7 9h10v6H7z',
  Color: 'M12 2Q5 10 5 14a7 7 0 0 0 14 0Q19 10 12 2Z M9 15q0 2 3 3',
  Behavior: 'M4 5h16M4 12h16M4 19h16M8 3v4M16 10v4M10 17v4',
  Reset: 'M3 5v6h6M3 11a9 9 0 1 1 2 7',
  Replay: 'M3 5v6h6M3 11a9 9 0 1 1 2 7',
  Shuffle: 'M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18q4 0 6-3m6-7q1-2 6-2l-3-3m3 3-3 3',
  Copy: 'M8 8h12v13H8zM15 5V3H4v13h1',
  Full: 'M2 4h20v13H2zM12 17v4m-5 0h10',
  Mobile: 'M6 2h12v20H6zM11 18h2',
  Share: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  Preview: 'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
}
// Colors of a preset as flat bands.
const bands = (tint) => `linear-gradient(90deg,${tint.map((c, i) => `${c} ${100 * i / tint.length}% ${100 * (i + 1) / tint.length}%`).join(',')})`
const icon = (key) => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[key]}"/></svg>`
const button = (action, label, body, tip = false) =>
  `<rdev-press-button><button data-action="${action}"${tip ? '' : ' title="' + label + '"'} aria-label="${label}">${body}</button></rdev-press-button>`
const actionTip = (action, label, key) =>
  `<rdev-tooltip>${button(action, label, icon(key), true)}<span hidden role="tooltip" id="action-${action}">${label}</span></rdev-tooltip>`
const segment = (id, items) =>
  `<rdev-segment role="group" aria-label="${id}" id="${id}">${items.map((v, i) => `<button value="${v}" title="${v}" aria-label="${v}" aria-pressed="${!i}">${paths[v] ? icon(v) : `<i class="${v}"></i>`}</button>`).join('')}</rdev-segment>`

// On phones the panel is taller than the screen. A small copy of the view stays above it:
// the stage keeps its size and is only scaled, so the effect does not restart.
function keepInView(stage) {
  const holder = stage.parentElement
  const narrow = matchMedia('(max-width:959.98px) and (min-height:600px)')
  let past = false
  const show = () => {
    const small = past && narrow.matches
    if (small === stage.classList.contains('mini')) return
    if (small) {
      const { width, height } = stage.getBoundingClientRect()
      const top = $header().getBoundingClientRect().bottom
      const room = innerHeight * 0.3 - top
      const scale = Math.floor(Math.min((room - 16) / height, 1) * 1000) / 1000
      holder.style.setProperty('--mini-top', top + 'px')
      holder.style.setProperty('--mini-room', room + 'px')
      holder.style.paddingBottom = height + 'px'
      Object.assign(stage.style, {
        width: width + 'px',
        height: height + 'px',
        top: top + 8 + 'px',
        left: (innerWidth - width * scale) / 2 + 'px',
        scale,
      })
    } else {
      holder.style.paddingBottom = ''
      for (const name of ['width', 'height', 'top', 'left', 'scale']) stage.style[name] = ''
    }
    stage.classList.toggle('mini', small)
    holder.classList.toggle('has-mini', small)
  }
  // The panel crosses a line at 30% of the screen height.
  new IntersectionObserver((entries) => {
    past = entries.at(-1).isIntersecting
    show()
  }, { rootMargin: '-30% 0px -69% 0px' }).observe(document.querySelector('.controls'))
  narrow.addEventListener('change', show)
}
const $header = () => document.querySelector('header')

export function customize(id, values, apply, play) {
  const $ = (selector) => document.querySelector(selector)
  const { presets, replay } = panels[id]
  const settings = settingsFor(id)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const stage = $('.stage')
  $('.workspace').classList.add('customize')
  const defaults = Object.fromEntries(settings.map((s) => [s.name, s.default]))
  let state = { ...defaults }
  const undo = [],
    redo = [],
    locks = new Set()
  let origin = 0,
    baseline = defaults,
    dragging = null,
    grouped = false,
    changesOnly = true
  const kept = (from) => Object.fromEntries(settings.filter((s) => s.keep).map((s) => [s.name, from[s.name]]))
  const snapshot = () => ({ state, origin, baseline })
  function restore(from, to) {
    if (!from.length) return
    to.push(snapshot())
    const previous = from.pop()
    origin = previous.origin
    baseline = previous.baseline
    update(previous.state, null, false)
  }
  const cardRow = (names, action, list) =>
    `<div class="${names}" role="radiogroup" aria-label="Presets">${list.map((p, i) => button(action + i, p.name, `<span class="mini" aria-hidden="true" style="background:${bands(p.tint)}"></span>` + p.name, true)).join('')}</div>`
  const replayButton = replay ? button('play', 'Replay', icon('Replay') + '<span>Replay</span>') : ''
  const colors = [...new Set(presets.flatMap((p) => p.tint))].join(',')
  function row(s) {
    const { name, label, type, min, max, step, unit, options } = s
    const attrs = `aria-label="${label}" name="${name}"`
    const field =
      type === 'range'
        ? `<rdev-range chip unit="${unit}" ${s.default == null ? '' : `default="${s.default}"`}><input type="range" ${attrs} min="${min}" max="${max}" step="${step}" ></rdev-range>`
        : type === 'color'
          ? `<rdev-color popup swatches="${colors}"><input type="color" ${attrs} ></rdev-color>`
          : type === 'choice'
            ? `<rdev-select-motion><select ${attrs}>${Object.entries(options).filter(([v]) => !v.startsWith('flap '))
                .map(([v, o]) => `<option value="${v}">${o}</option>`)
                .join('')}</select></rdev-select-motion>`
            : type === 'toggle'
              ? `<rdev-switch><input type="checkbox" role="switch" ${attrs}></rdev-switch>`
              : `<input maxlength="${s.max || 48}" type="text" ${attrs}>`
    return `<div id="set-${name}" class="row kind-${type}${s.max > 48 ? ' wide' : ''}"><rdev-tooltip><rdev-press-button><button>${label}</button></rdev-press-button><span hidden role="tooltip" id="tip-${name}">${type === 'range' ? min + ' to ' + max + unit + ' · ' : ''}Default ${s.raw || 'empty'}</span></rdev-tooltip>${button('lock-' + name, 'Lock ' + label + ' for Shuffle', icon('Lock'))}${button('reset-' + name, 'Reset ' + label, icon('Reset'))}${field}</div>`
  }
  // Focus colors and labels for assistive technology change no look: they go last, folded.
  const quiet = (s) => id !== 'autoplay' && (s.type === 'color' && s.inherited || /(-focus|^--ring)$|(^|-)(label|status)$/.test(s.name))
  const visual = settings.filter((s) => !quiet(s))
  const quietRows = settings.filter(quiet)
  const names = [...new Set(visual.map((s) => s.group))]
  const groups =
    names.length > 1 && names.every((g) => visual.filter((s) => s.group === g).length >= 2) ? names : [null]

  $('#view').insertAdjacentHTML(
    'beforeend',
    `<div class="tools">${replayButton}<rdev-tooltip>${button('compare', 'Compare', 'Compare', true)}<span hidden role="tooltip" id="compare-tip">Compare to defaults</span></rdev-tooltip>${covered.has(id) ? '' : segment('Background', [...(grounded.has(id) ? ['Preset'] : []), 'Dark', 'Light', 'Checker'])}${segment('Width', ['Full', 'Mobile'])}</div><span id="badge" hidden>Showing defaults</span>`,
  )
  $('.controls').innerHTML =
    `<div class="head"><h2>Customize</h2>${actionTip('undo', 'Undo', 'Undo')}${actionTip('redo', 'Redo', 'Redo')}${actionTip('shuffle', 'Shuffle', 'Shuffle')}${actionTip('reset', 'Reset all', 'Reset')}${actionTip('share', 'Copy link', 'Share')}</div>
<div class="body">${visual.length ? '' : `<p class="note">This effect takes its look from your own content and CSS. <a href="#settings">How to use it</a> shows what to change.</p>`}${presets.length > 1 ? cardRow('presets', 'preset', presets) : ''}${settings.some((s) => s.name === 'look') ? cardRow('presets looks', 'look', flapColors) : ''}
<div class="settings">${groups
      .map(
        (g) =>
          `<section>${g ? '<h3>' + g + '</h3>' : ''}${visual
            .filter((s) => g === null || s.group === g)
            .map(row)
            .join('')}</section>`,
      )
      .join('')}${quietRows.length ? `<details class="quiet"${visual.length ? '' : ' open'}><summary>Accessibility</summary>${quietRows.map(row).join('')}</details>` : ''}</div>
</div><footer><span id="count" aria-live="polite"></span>${button('restore', 'Restore preset', 'Restore')}${button('copy', 'Copy code', icon('Copy') + 'Copy code')}</footer>`
  if (!visual.length) $('.controls [data-action=shuffle]')?.closest('rdev-tooltip').remove()
  $('.controls').insertAdjacentHTML('afterend', '<rdev-toast id="notice"></rdev-toast>')
  $('.settings-head .copy-example').insertAdjacentHTML(
    'beforebegin',
    `<rdev-segment id="scope" role="group" aria-label="Code settings" title="Changes only includes values that differ from library defaults"><button value="all" aria-pressed="false">All settings</button><button value="changes" aria-label="Changes only — differs from library defaults" aria-pressed="true">Changes only</button></rdev-segment>`,
  )
  const field = (s) => $('#set-' + s.name + ' [name]')
  // The first preset names the colors of the page, or a focus color for the background of its scene.
  const same = (s, v) => v === presets[0].values[s.name] && (/^Canvas/.test(s.raw) || /(-focus|^--ring)$/.test(s.name))
  function serialize(input, changes = false) {
    const result = new Map()
    for (const s of settings) {
      const v = input[s.name]
      if (s.omitDefault && v === s.default) continue
      if (input.look?.startsWith('flap') && ownedByLook(s)) continue
      if ((s.name === 'label' && id === 'autoplay' || s.name === 'message' || s.name === 'aria-label') && !v) continue
      if (v == null || v === false || (changes && (v === s.default || same(s, v)))) continue
      if (s.modes && v === 'colorful') {
        result.set('colorful', true)
        if (!changes) result.set(s.name, s.default)
      } else
        result.set(
          s.name,
          v === true ? '' : String(v) + (s.alpha || (s.name.startsWith('--') ? s.unit || '' : '')),
        )
    }
    return result
  }
  function render() {
    const preset = presets[comparing ? 0 : origin] ?? presets[0]
    apply(serialize(comparing ? { ...defaults, ...kept(state) } : state), preset.name)
    $('#view').style.setProperty('--ground', preset.tint[0])
  }
  function update(patch, source, record = true, index) {
    const next = { ...state, ...patch }
    if (record && (index !== undefined || Object.keys(patch).some((k) => next[k] !== state[k]))) {
      if (!grouped || !source || source !== dragging) undo.push(snapshot())
      grouped = !!source && source === dragging
      redo.length = 0
    }
    if (index !== undefined) {
      origin = index
      baseline = next
    }
    // The layout of a section is a choice of its own, not an edit of a preset.
    baseline = { ...baseline, ...kept(next) }
    state = next
    $('[data-action=undo]').disabled = !undo.length
    $('[data-action=redo]').disabled = !redo.length

    for (const s of settings) {
      const v = state[s.name]
      $('#set-' + s.name).classList.toggle('changed', v !== baseline[s.name])
      $('#set-' + s.name).hidden = !!state.look?.startsWith('flap') && ownedByLook(s) || s.type === 'choice' && Object.keys(s.options).length < 2
      for (const mode of s.modes || [])
        $('[data-action=mode-' + mode + ']').setAttribute('aria-pressed', mode === 'auto' ? v == null : v === mode)
      const input = field(s)
      if (s.disabledBy) input.disabled = state[s.disabledBy]
      if (s.type === 'color' && s.raw === 'transparent') input.parentElement.classList.toggle('transparent', v == null)
      if (source === s) continue
      if (s.type === 'toggle') input.checked = v
      else {
        // The color sets of Flap are its presets.
        input.value = s.name === 'look' ? v.split(' ')[0] : s.modes?.includes(v) ? s.default : (v ?? state[s.raw] ?? s.inherited ?? presets[0].values[s.name])
        input.parentElement.refresh?.()
      }
    }
    $('.workspace').classList.toggle('worn', !!state.look?.startsWith('flap'))
    const changed = settings.some((s) => !s.keep && state[s.name] !== s.default)
    const diff = settings.filter((s) => state[s.name] !== baseline[s.name]).length
    $('#count').textContent =
      (flapColors.find((l) => l.value === state.look) ?? presets[origin] ?? { name: 'Defaults' }).name + (diff ? ' · ' + diff + (diff === 1 ? ' edit' : ' edits') : '')
    $('[data-action=restore]').parentElement.hidden = !diff
    compare.disabled = !changed
    if (!changed && comparing) hold(false)
    render()
    paint()
    values.clear()
    for (const [key, value] of code()) values.set(key, value)
    publish()
    if (replay && Object.keys(patch).length && !document.hidden && !reduced.matches) play()
  }
  // The copied code stands on the same color as the preview.
  function code(changes) {
    const result = serialize(state, changes)
    if (grounded.has(id)) result.set('ground', (presets[origin] ?? presets[0]).tint[0])
    return result
  }
  function publish() {
    $('.properties').panelValues = code(changesOnly)
    $('.properties').dispatchEvent(new Event('settingschange'))
  }
  function parse(s, v) {
    if (v == null) return s.default
    if (s.type === 'range')
      return /^-?(?:\d+\.?\d*|\.\d+)$/.test(v) &&
        +v >= s.min &&
        +v <= s.max &&
        Math.abs((v - s.min) / s.step - Math.round((v - s.min) / s.step)) < 1e-6
        ? +v
        : s.default
    if (s.type === 'toggle') return ['true', 'false'].includes(v) ? v === 'true' : s.default
    if (s.type === 'choice') return Object.hasOwn(s.options, v) ? v : s.default
    if (s.type === 'color')
      return /^#[a-f0-9]{6}$/i.test(v) || s.modes?.includes(v) ? v.toLowerCase() : s.default
    if (s.literal) return v.length <= s.max ? v : s.default
    if (s.numeric) return /^\d+(\.\d+)?$/.test(v) && +v <= 99999999 ? v : s.default
    if (s.swatches && v && !/^#[a-f0-9]{6}(?:[, ]+#[a-f0-9]{6})*$/i.test(v)) return s.default
    if (
      s.name.startsWith('--') &&
      (!CSS.supports(s.name.endsWith('fill') ? 'color' : 'border', v) || /url|var/i.test(v))
    )
      return s.default
    // Announcement templates need braces; CSS values never do.
    const unsafe = s.name.startsWith('--') ? /[<>"{};\\]/ : /[<>"\\]/
    return unsafe.test(v) || v.length > (s.max || 48) ? s.default : v
  }
  for (const s of settings) {
    const f = field(s)
    $('#set-' + s.name + ' rdev-tooltip button').onclick = () => f.focus()
    if (s.type === 'range')
      f.onpointerdown = () => {
        dragging = s
        grouped = false
      }
    f.oninput = f.onchange = () => {
      const v = s.type === 'toggle' ? f.checked : parse(s, f.value)
      if (v !== state[s.name]) update({ [s.name]: v }, s)
    }
    if (s.type === 'text')
      f.onblur = () => {
        f.value = state[s.name]
      }
    for (const mode of s.modes || []) {
      const label = mode === 'auto' ? 'Follow pointer' : mode === 'none' ? 'No background' : 'Colorful icons'
      f.parentElement.insertAdjacentHTML('afterend', button('mode-' + mode, label, label))
      $('[data-action=mode-' + mode + ']').onclick = () => update({ [s.name]: mode === 'auto' ? null : mode })
    }
  }
  for (const event of ['pointerup', 'pointercancel', 'blur'])
    window.addEventListener(event, () => {
      dragging = null
      grouped = false
    })
  $('#scope').onchange = ({ detail }) => {
    changesOnly = detail.value === 'changes'
    publish()
  }
  $('.controls').onkeydown = (e) => {
    if (
      !(e.ctrlKey || e.metaKey) ||
      e.key.toLowerCase() !== 'z' ||
      e.target.matches('input[type=text],input[type=number],textarea,[contenteditable]')
    )
      return
    e.preventDefault()
    e.shiftKey ? restore(redo, undo) : restore(undo, redo)
  }
  for (const lock of document.querySelectorAll('[data-action^=lock-]'))
    lock.setAttribute('aria-pressed', 'false')
  $('#Width').onchange = ({ detail }) => $('.stage').classList.toggle('mobile', detail.value === 'Mobile')

  const background = $('#Background')
  if (grounded.has(id)) stage.dataset.background = 'Preset'
  if (background) background.onchange = ({ detail }) => (stage.dataset.background = detail.value)
  keepInView(stage)
  $('.workspace').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-action]')
    if (!b) return
    const a = b.dataset.action
    if (a === 'undo') restore(undo, redo)
    if (a === 'redo') restore(redo, undo)
    if (a.startsWith('lock-')) {
      const name = a.slice(5)
      locks.has(name) ? locks.delete(name) : locks.add(name)
      b.setAttribute('aria-pressed', locks.has(name))
    }
    if (a === 'restore') update(baseline)
    if (a === 'reset') {
      update({ ...presets[0].values, ...kept(state) }, null, true, 0)
      stage.querySelector('rdev-preset form')?.reset()
      const autoplay = stage.querySelector('.autoplay-demo')
      if (autoplay) {
        for (const input of autoplay.querySelectorAll('input')) input.value = input.defaultValue
        autoplay.querySelector('rdev-autoplay').dispatchEvent(new Event('input'))
      }
    }
    if (a.startsWith('reset-')) {
      const name = a.slice(6)
      update({ [name]: baseline[name] })
      $('#set-' + name + ' button').focus()
    }
    if (a.startsWith('preset')) update({ ...presets[+a.slice(6)].values, ...kept(state) }, null, true, +a.slice(6))
    if (/^look\d/.test(a)) update({ look: flapColors[+a.slice(4)].value })
    if (a === 'play') play()
    if (a === 'shuffle') {
      const pick = (list) => list[Math.floor(Math.random() * list.length)]
      const patch = {}
      for (const s of settings) {
        if (s.keep || locks.has(s.name)) continue
        if (s.type === 'text') patch[s.name] = pick(presets).values[s.name]
        else if (s.type === 'range') {
          const [lo, hi] = s.shuffle || [s.min, s.max]
          patch[s.name] = +(
            lo +
            Math.floor(Math.random() * (1 + Math.round((hi - lo) / s.step))) * s.step
          ).toFixed(3)
        } else
          patch[s.name] =
            s.type === 'toggle'
              ? !state[s.name]
              : pick(s.options ? Object.keys(s.options) : colors.split(','))
      }
      update(patch)
    }
    if (a === 'copy' || a === 'share') {
      try {
        const share = a === 'share'
        if (share) {
          const url = new URL(location.href)
          url.search = ''
          for (const s of settings)
            if (state[s.name] !== s.default) url.searchParams.set(s.name, state[s.name])
          if (!url.search && settings.some(s => s.default !== presets[0].values[s.name]))
            url.searchParams.set(settings[0].name, state[settings[0].name] ?? '')
          history.replaceState(history.state, '', url)
        }
        await navigator.clipboard.writeText(
          share ? location.href : $('#settings-example code').textContent.trimEnd(),
        )
        $('#notice').show(share ? 'Link copied' : 'Copied')
      } catch {
        $('#notice').show('Clipboard unavailable')
      }
    }
  })
  const compare = $('[data-action=compare]')
  compare.setAttribute('aria-pressed', 'false')
  let comparing = false
  function hold(active) {
    if (active === comparing || (active && compare.disabled)) return
    comparing = active
    $('#badge').hidden = !active
    compare.setAttribute('aria-pressed', active)
    stage.inert = active
    render()
    if (replay && !reduced.matches) play()
  }
  let press
  function begin(e) {
    if (press || compare.disabled) return
    press = { time: e.timeStamp, previous: comparing }
    hold(true)
  }
  function release(e) {
    if (!press) return
    const tap = ['pointerup', 'keyup'].includes(e.type) && e.timeStamp - press.time < 300
    const { previous } = press
    press = null
    hold(tap ? !previous : previous)
  }
  compare.onpointerdown = (e) => {
    if (e.button !== 0) return
    compare.setPointerCapture(e.pointerId)
    begin(e)
  }
  compare.onpointerup = compare.onpointercancel = compare.onlostpointercapture = compare.onblur = release
  window.addEventListener('blur', release)
  document.addEventListener('visibilitychange', release)
  compare.onkeydown = compare.onkeyup = (e) => {
    if (![' ', 'Enter'].includes(e.key)) return
    e.preventDefault()
    if (e.type === 'keydown') begin(e)
    else release(e)
  }
  compare.onclick = (e) => {
    if (!e.detail && !press) hold(!comparing)
  }

  const mainCards = [...document.querySelectorAll('.controls .presets:not(.looks) button[data-action]')]
  const lookCards = [...document.querySelectorAll('.controls .looks button[data-action]')]
  function paint() {
    lookCards.forEach((card, i) => {
      const chosen = flapColors[i].value === state.look
      card.tabIndex = chosen ? 0 : -1
      card.setAttribute('aria-checked', chosen)
    })
    const selected = settings.every((s) => state[s.name] === baseline[s.name]) ? origin : -1
    mainCards.forEach((card, i) => {
      card.tabIndex = i === Math.max(0, origin) ? 0 : -1
      card.classList.toggle('modified', i === origin && selected < 0)
      card.setAttribute('aria-checked', i === selected)
    })
  }
  for (const cards of [mainCards, lookCards]) cards.forEach((card, i) => {
    card.setAttribute('role', 'radio')
    card.onkeydown = (e) => {
      const delta = {
        ArrowDown: 1,
        ArrowRight: 1,
        ArrowLeft: -1,
        ArrowUp: -1,
        Home: -i,
        End: cards.length - 1 - i,
      }[e.key]
      if (delta === undefined) return
      e.preventDefault()
      const next = cards[(i + delta + cards.length) % cards.length]
      next.focus()
      next.click()
    }
  })

  const params = new URLSearchParams(location.search)
  const given = settings.filter((s) => params.has(s.name))
  // A layout alone in the address keeps the first preset.
  state = given.every((s) => s.keep)
    ? { ...presets[0].values, ...Object.fromEntries(given.map((s) => [s.name, parse(s, params.get(s.name))])) }
    : Object.fromEntries(settings.map((s) => [s.name, parse(s, params.get(s.name))]))
  origin = presets.findIndex((p) => settings.every((s) => s.keep || state[s.name] === p.values[s.name]))
  baseline = presets[origin]?.values || defaults
  update({})
  return update
}
