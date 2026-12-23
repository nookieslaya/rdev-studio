import {effectUrl, galleryUrl, galleryFilters} from './routes.js'
import {effects, categories, triggers, matches, remember, isFavourite, toggleFavourite} from './catalog.js'
import {mountEffect} from './mount.js'
import {icon} from './icons.js'
import {onShortcut} from './palette.js'

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
// These tiles open and close by themselves while they are on screen.
const looping = new Set(['header','carousel','table','pagination','skeleton','choice','alert','combobox','calendar','command','passcode','stepper','tags','range','color','tabs','menu','drawer','dialog','tooltip','toast','switch','progress','transition'])

function slide(range, end) {
  const start = range.value, began = performance.now()
  const move = now => {
    const t = reduced.matches ? 1 : Math.min(1, Math.max(0, now - began) / 900)
    range.value = Math.round(start + (end - start) * (1 - (1 - t) ** 3))
    if (t < 1 && range.isConnected) requestAnimationFrame(move)
  }
  requestAnimationFrame(move)
}

export function connectGallery() {
  const find = selector => document.querySelector(selector)
  const grid = find('.grid')
  const filters = find('.filters')
  const search = find('.gallery-search input')
  const empty = find('.empty')
  find('.gallery-search').hidden = false

  const count = id => effects.filter(effect => effect.category === id).length
  filters.querySelector('rdev-magnet').innerHTML = [['', 'All', effects.length], ...Object.entries(categories).map(([id, name]) => [id, name, count(id)])]
    .map(([id, name, total]) => `<label><input type="radio" name="category" value="${id}">${name}<small>${total}</small></label>`).join('')
  for (const [id, name] of Object.entries(triggers)) filters.trigger.append(new Option(name, id))

  const tiles = new Map(effects.map(effect => [effect, createTile(effect)]))
  grid.append(...tiles.values())

  const read = () => Object.fromEntries(['category', 'trigger', 'sort'].map(name => [name, filters.elements[name].value]))
  function restore() {
    const params = galleryFilters(location.href)
    // Unknown values from an edited address fall back to the first option.
    const radios = [...filters.querySelectorAll('[name=category]')]
    ;(radios.find(radio => radio.value === params.category) ?? radios[0]).checked = true
    for (const name of ['trigger', 'sort']) {
      const select = filters.elements[name]
      select.value = params[name] ?? ''
      if (select.selectedIndex < 0) select.selectedIndex = 0
    }
    search.value = params.q ?? ''
  }
  function apply() {
    const {category, trigger, sort} = read()
    const query = search.value.trim()
    const ordered = [...effects]
    if (sort === 'name') ordered.sort((a, b) => a.title.localeCompare(b.title, 'en'))
    if (sort === 'favorites') ordered.sort((a, b) => isFavourite(b.slug) - isFavourite(a.slug))
    const visible = ordered.filter(effect => (!category || effect.category === category) && (!trigger || effect.trigger === trigger) && matches(effect, query))
    ordered.forEach((effect, position) => {
      const tile = tiles.get(effect)
      tile.hidden = !visible.includes(effect)
      // Moving a tile reconnects its effect, so leave tiles that are already in place.
      const occupant = grid.children[position]
      if (occupant === tile) return
      if (grid.moveBefore) grid.moveBefore(tile, occupant)
      else grid.insertBefore(tile, occupant)
    })
    find('#gallery h1').textContent = categories[category] ?? 'All effects'
    empty.hidden = visible.length > 0
    empty.querySelector('p').textContent = query ? `Nothing matches “${query}” with the selected filters.` : 'No effect matches the selected filters.'
    find('#gallery [role=status]').textContent = `${visible.length} ${visible.length === 1 ? 'effect' : 'effects'}`

    const url = galleryUrl({category, trigger, sort, q:query}, location.href)
    history.replaceState(history.state, '', url + location.hash)
    remember('sessionStorage', 'gallery-url', url)
    remember('sessionStorage', 'gallery-order', JSON.stringify(visible.map(effect => effect.slug)))
  }
  function applyWithMotion() {
    if (document.startViewTransition && !reduced.matches) document.startViewTransition(apply)
    else apply()
  }

  filters.addEventListener('submit', event => event.preventDefault())
  filters.addEventListener('change', applyWithMotion)
  search.addEventListener('input', apply)
  empty.querySelector('button').addEventListener('click', () => {
    filters.reset()
    filters.querySelector('[name=category]').checked = true
    search.value = ''
    apply()
    search.focus()
  })
  onShortcut(() => { search.focus(); search.select() })
  restore()
  apply()
  // On phones the categories are one row, so bring the chosen one into it.
  document.addEventListener('page-shown', () => {
    const row = filters.querySelector('rdev-magnet')
    row.scrollLeft = row.querySelector(':checked').parentElement.offsetLeft - 16
  }, {once:true})

  // Effects start when a tile comes near the screen. Endless motion stops again outside it.
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      const stage = target.querySelector('.tile-stage')
      if (isIntersecting && !stage.hasChildNodes()) mountEffect(stage, effects.find(effect => effect.slug === target.dataset.slug))
      stage.querySelector('rdev-fragment')?.toggleAttribute('paused', !isIntersecting)
    }
  }, {rootMargin:'300px'})
  const onScreen = new Set()
  let timer, turn = 0
  // Neighbours take turns, so they never move all at once.
  const step = () => {
    turn++
    let i = 0
    for (const tile of onScreen) if ((turn + i++) % 3 === 0 && tile.firstElementChild.hasChildNodes()) tile.step()
  }
  const sync = () => {
    clearInterval(timer)
    if (onScreen.size && !document.hidden && !reduced.matches) timer = setInterval(step, 700)
  }
  const watcher = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) isIntersecting ? onScreen.add(target) : onScreen.delete(target)
    sync()
  }, {threshold:.3})
  document.addEventListener('visibilitychange', sync)
  reduced.addEventListener('change', sync)
  document.addEventListener('page-shown', () => {
    for (const tile of tiles.values()) {
      observer.observe(tile)
      if (tile.step) watcher.observe(tile)
    }
  }, {once:true})
}

function createTile(effect) {
  const tile = document.createElement('article')
  tile.className = 'tile'
  tile.dataset.slug = effect.slug
  tile.style.viewTransitionName = 'tile-' + effect.slug
  tile.innerHTML = `<div class="tile-stage"></div>
    <div class="tile-info"><a href="${effectUrl(effect.slug)}"><h2>${effect.title}</h2><p>${effect.blurb}</p></a>
    <button class="star" type="button" aria-label="Favorite: ${effect.title}" aria-pressed="${isFavourite(effect.slug)}">${icon('star')}</button></div>`
  // Text effects play once when they appear. Pointing at the tile or focusing its link shows the motion again.
  const replay = () => tile.querySelector('rdev-reveal, rdev-rotor, rdev-swell, rdev-assemble, rdev-cipher, rdev-counter')?.play()
  tile.addEventListener('pointerenter', replay)
  tile.querySelector('.tile-info a').addEventListener('focus', replay)
  if (effect.category === 'buttons') {
    const preview = event => {
      const host = tile.querySelector('.button-mini')
      if (!host) return
      const active = ['pointerenter','focusin'].includes(event.type)
      const button = host.querySelector('button')
      const box = button.getBoundingClientRect()
      const send = type => button.dispatchEvent(new PointerEvent(type, {
        pointerId: 1, clientX:box.left + box.width * .35, clientY:box.top + box.height / 2
      }))
      switch (effect.slug) {
        case 'roll': host.classList.toggle('preview', active); break
        case 'shine': host.classList.toggle('sweep', active); break
        case 'trace': send(active ? 'pointerenter' : 'pointerleave'); break
        case 'press-button':
        case 'hold': send(active ? 'pointerdown' : 'pointercancel'); break
        case 'segment': host.querySelectorAll('button')[Number(active)].click(); break
        case 'submit':
          if (active && host.done && !button.disabled) {
            host.action = signal => new Promise(resolve => {
              const timer = setTimeout(finish, 550)
              function finish() {
                clearTimeout(timer)
                signal.removeEventListener('abort', finish)
                resolve()
              }
              signal.addEventListener('abort', finish, {once:true})
            })
            button.click()
          }
          break
        default:
          if (button.getAttribute('aria-pressed') !== String(active)) button.click()
      }
    }
    for (const type of ['pointerenter','pointerleave','focusin','focusout'])
      tile.addEventListener(type, preview)
  }
  if (effect.slug === 'glimpse') {
    const preview = event => {
      const host = tile.querySelector('rdev-glimpse')
      if (!host?.active || event.pointerType === 'touch') return
      if (event.type === 'focusout' || event.type === 'pointerleave') {
        host.stop()
        host.reset()
        return
      }
      const {top, left, height, width} = host.getBoundingClientRect()
      const y = event.clientY ?? top + height / 2
      const index = Math.max(0, Math.min(2, Math.floor(3 * (y - top) / height)))
      if (host.layer.hidden) host.values.y = {x:index === 0 ? height / 2 : 0, v:0}
      if (event.type === 'focusin') host.show(host.rows[index])
      else host.show(host.rows[index], left + width * .32, y)
    }
    for (const type of ['pointerenter','pointermove','pointerleave','focusin','focusout'])
      tile.addEventListener(type, preview)
  }
  if (['toss','roam'].includes(effect.slug)) {
    const nudge = () => {
      const host = tile.querySelector('.gesture-mini')
      if (!host?.active) return
      if (effect.slug === 'roam') host.v = -850
      else {
        for (const body of host.items) body.w = -390
        host.quiet = 0
      }
      host.run()
    }
    tile.addEventListener('pointerenter', nudge)
    tile.addEventListener('focusin', nudge)
  }
  if (effect.slug === 'ticker') {
    for (const event of ['pointerenter', 'focusin', 'pointerleave', 'focusout'])
      tile.addEventListener(event, () => tile.querySelector('rdev-ticker')?.setAttribute('speed', tile.matches(':hover,:focus-within') ? '130' : '40'))
  }
  let pulse
  if (['sideways','sidebar','bento','chapters','expand','curtain','squish'].includes(effect.slug)) {
    for (const event of ['pointerenter','focusin','pointerleave','focusout']) tile.addEventListener(event, () => {
      clearInterval(pulse)
      const active = event === 'pointerenter' || event === 'focusin'
      const stage = tile.firstElementChild
      const box = stage.querySelector('.layout-mini')
      box?.scrollTo({top:active ? box.clientHeight * .72 : 0, behavior:reduced.matches ? 'instant' : 'smooth'})
      stage.querySelector('rdev-sidebar')?.toggleAttribute('rail', active)
      const grid = stage.querySelector('rdev-bento')
      if (grid) grid.open = active ? 0 : -1
      const liquid = stage.querySelector('rdev-squish')
      if (liquid && active && !reduced.matches) {
        let x = .7
        const press = () => {
          if (!liquid.isConnected || reduced.matches || document.hidden || !tile.getClientRects().length) return clearInterval(pulse)
          liquid.press(x,.42)
          x = 1 - x
        }
        press()
        pulse = setInterval(press,1100)
      }
    })
  }
  if (['canopy','pile','split','fold','spill','drift'].includes(effect.slug)) for (const event of ['pointerenter','pointerleave','focusin','focusout']) {
    tile.addEventListener(event, () => {
      const active = event === 'pointerenter' || event === 'focusin'
      const stage = tile.firstElementChild
      const box = stage.querySelector('.norda-scroll')
      box?.scrollTo({top:active ? box.clientHeight * .55 : 0, behavior:reduced.matches ? 'instant' : 'smooth'})
      stage.querySelector('rdev-split')?.setAttribute('value', active ? 72 : 50)
      const details = stage.querySelector('details')
      if (details && active !== details.hasAttribute('data-open')) details.querySelector('summary').click()
      const target = stage.querySelector('rdev-spill button,rdev-drift')
      if (target) {
        const r = target.getBoundingClientRect()
        target.dispatchEvent(new PointerEvent(active ? 'pointerenter' : 'pointerleave', {pointerType:'mouse',clientX:r.left,clientY:r.top}))
      }
    })
  }
  if (looping.has(effect.slug)) {
    const show = active => {
      tile.active = active
      const stage = tile.firstElementChild
      const trigger = stage.querySelector('rdev-tooltip button')
      trigger?.dispatchEvent(new PointerEvent(active ? 'pointerenter' : 'pointerleave', {pointerType:'mouse'}))
      stage.querySelector('.dialog-mini,.tabs-mini,.menu-mini,.drawer-mini')?.classList.toggle('open', active)
      const toast = stage.querySelector('rdev-toast')
      if (active && toast?.show && !toast.querySelector(':scope > div:not([role])')) toast.show('Settings saved', 'Undo', () => {})
      const second = stage.querySelectorAll('rdev-switch input')[1]
      if (second && second.checked !== active) second.click()
      const meter = stage.querySelector('rdev-progress progress')
      if (meter) {
        meter.value = active ? 100 : 35
        stage.querySelector('.progress-mini small').textContent = meter.value + '%'
      }
      const card = stage.querySelector('.transition-mini')
      if (card && card.classList.contains('open') !== active) {
        // Move the photo and title from their old places, like a shared-element transition.
        const parts = [...card.children], before = parts.map(part => part.getBoundingClientRect())
        card.classList.toggle('open', active)
        if (!reduced.matches) parts.forEach((part, i) => {
          const a = before[i], b = part.getBoundingClientRect()
          part.animate([{transformOrigin:'0 0', transform:`translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`}, {transformOrigin:'0 0', transform:'none'}], {duration:360, easing:'cubic-bezier(.22,.72,.2,1)'})
        })
      }
      const menu = stage.querySelector('rdev-header [data-menu]')
      if (menu && (menu.ariaExpanded === 'true') !== active) menu.click()
      stage.querySelector('rdev-carousel [data-step="1"]')?.click()
      if (active) stage.querySelector('rdev-table th:last-child > [data-order]')?.click()
      stage.querySelector('rdev-pagination')?.setAttribute('page', active ? 3 : 2)
      stage.querySelector('rdev-skeleton')?.toggleAttribute('loading', !active)
      const choices = stage.querySelectorAll('rdev-choice input')
      if (choices.length) choices[active ? 1 : 0].checked = true
      const alert = stage.querySelector('rdev-alert')
      if (alert) {
        alert.setAttribute('tone', active ? 'warning' : 'good')
        alert.firstElementChild.textContent = active ? 'Clouds after midnight' : 'Clear sky tonight'
        alert.lastElementChild.textContent = active ? 'Bring warm layers.' : 'We go as planned.'
      }
      const range = stage.querySelector('rdev-range')
      if (range) slide(range, active ? 90 : 25)
      const list = stage.querySelector('rdev-combobox select')
      if (list) {
        list.selectedIndex = list.selectedIndex % (list.options.length - 1) + 1
        list.dispatchEvent(new Event('change'))
      }
      stage.querySelector('rdev-calendar')?.pick?.(active ? 'next week' : 'next weekend')
      stage.querySelector('rdev-stepper')?.add?.(active ? 7 : -7)
      const command = stage.querySelector('rdev-command dialog input')
      if (command) {
        command.value = active ? 'co' : ''
        command.dispatchEvent(new Event('input'))
      }
      const tags = stage.querySelector('rdev-tags > input')
      if (tags) {
        tags.value = active ? 'Sunrise, Hiking, Drone' : 'Sunrise, Hiking'
        tags.dispatchEvent(new Event('change'))
      }
      const code = stage.querySelector('rdev-passcode')
      if (code?.reset) {
        code.reset()
        if (active) {
          const field = code.querySelector('input')
          field.value = '246810'
          field.dispatchEvent(new Event('input'))
          code.done()
        }
      }
      const color = stage.querySelector('rdev-color')
      if (color) {
        const swatches = [...color.querySelectorAll('button[value]')].map(button => button.value)
        color.value = swatches[(swatches.indexOf(color.value) + 1) % swatches.length]
      }
    }
    // Pointing at the tile or focusing it holds the open state. The loop goes on afterwards.
    const held = () => tile.matches(':hover,:focus-within')
    for (const event of ['pointerenter','pointerleave','focusin','focusout'])
      tile.addEventListener(event, () => { if (tile.active !== held()) show(held()) })
    tile.step = () => { if (!held()) show(!tile.active) }
  }
  const star = tile.querySelector('.star')
  star.addEventListener('click', () => {
    toggleFavourite(effect.slug)
    star.setAttribute('aria-pressed', isFavourite(effect.slug))
  })
  return tile
}
