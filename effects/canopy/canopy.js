export function connectCanopy(host) {
  const controller = new AbortController()
  const {signal} = controller

  const bar = host.querySelector('header'), links = bar?.querySelector('nav')
  if (!links) return
  const created = []
  function add(parent, tag) {
    const child = document.createElement(tag)
    created.push(child)
    parent.append(child)
    return child
  }
  let button = host.querySelector('[data-menu]')
  if (!button) {
    button = add(links.parentElement, 'button')
    button.type = 'button'
    button.dataset.menu = ''
  }
  const action = links.nextElementSibling?.matches('[data-panel],[data-menu]') ? null : links.nextElementSibling
  if (action && action !== button) action.classList.add('canopy-cta')
  let panel = host.querySelector('[data-panel]'), content
  const number = () => panel.querySelectorAll('a,button').forEach((a,i) => a.style.setProperty('--i', i))
  if (!panel) {
    panel = add(bar, 'div')
    panel.dataset.panel = ''
    const list = document.createElement('div')
    panel.append(list)
    const fill = () => {
      list.replaceChildren()
      for (const link of [...links.querySelectorAll('a'), action?.matches('a,button') ? action : action?.querySelector('a,button')]) {
        if (!link || link === button) continue
        const copy = link.cloneNode(true)
        copy.removeAttribute('id')
        copy.removeAttribute('class')
        if (link.matches('button')) copy.onclick = () => link.click()
        list.append(copy)
      }
      number()
    }
    fill()
    // Keep the menu in step with links that change later.
    content = new MutationObserver(fill)
    for (const node of [links, action]) if (node) content.observe(node, {childList:true, characterData:true, subtree:true, attributes:true, attributeFilter:['href']})
  }
  number()
  const originalLabel = button.getAttribute('aria-label')
  const update = () => {
    button.setAttribute('aria-label', host.getAttribute('label') || originalLabel || 'Menu')
    if (host.hasAttribute('still')) host.removeAttribute('away')
  }
  update()
  const observer = new MutationObserver(update)
  observer.observe(host, {attributes:true, attributeFilter:['label','still']})
  let box
  try { box = host.parentElement?.closest(host.getAttribute('scroller') || ':not(*)') } catch {}
  host.toggleAttribute('contained', !!box)
  host.addEventListener('focusin', () => host.removeAttribute('away'), {signal})
  const mark = add(links, 'i')
  signal.onabort = () => {
    observer.disconnect()
    content?.disconnect()
    created.forEach(el => el.remove())
    action?.classList.remove('canopy-cta')
    panel.inert = false
    host.removeAttribute('away')
    host.removeAttribute('compact')
    host.removeAttribute('contained')
    host.removeAttribute('open')
  }
  mark.className = 'canopy-mark'; mark.setAttribute('aria-hidden', 'true'); links.prepend(mark)
  let last = (box ? box.scrollTop : scrollY), travel = 0
  const open = value => {
    host.toggleAttribute('open', value)
    button.setAttribute('aria-expanded', value); panel.inert = !value
  }
  open(false)
  const scroll = () => {
    const y = Math.max(0, (box ? box.scrollTop : scrollY)), step = y - last
    last = y
    host.toggleAttribute('compact', y > 60)
    travel = Math.sign(step) === Math.sign(travel) ? travel + step : step
    if (host.hasAttribute('open') || host.querySelector(':focus-visible') || host.hasAttribute("still") || y < 300) host.removeAttribute('away')
    else if (Math.abs(travel) > 24) host.toggleAttribute('away', travel > 0)
  }
  ;(box || window).addEventListener('scroll', scroll, {passive: true, signal}); scroll()
  const point = link => {
    if (!link) return mark.style.opacity = 0
    const shown = mark.style.opacity === '1'
    if (!shown) mark.style.transition = 'opacity .2s'
    mark.style.width = link.offsetWidth + 'px'; mark.style.translate = link.offsetLeft + 'px 0'
    mark.offsetWidth; mark.style.transition = ''; mark.style.opacity = 1
  }
  links.addEventListener('pointerover', e => e.pointerType === 'mouse' && point(e.target.closest('a')), {signal})
  links.addEventListener('pointerleave', () => point(), {signal})
  links.addEventListener('focusin', e => { host.removeAttribute('away'); if (e.target.matches(':focus-visible')) point(e.target) }, {signal})
  links.addEventListener('focusout', () => point(), {signal})
  button.addEventListener('click', () => open(!host.hasAttribute('open')), {signal})
  panel.addEventListener('click', e => e.target.closest('a,button') && open(false), {signal})
  addEventListener('keydown', e => { if (e.key === 'Escape' && host.hasAttribute('open')) { open(false); button.focus() } }, {signal})
  addEventListener('pointerdown', e => host.contains(e.target) || open(false), {signal})
  matchMedia('(min-width: 801px)').addEventListener('change', () => open(false), {signal})
  return () => controller.abort()
}
