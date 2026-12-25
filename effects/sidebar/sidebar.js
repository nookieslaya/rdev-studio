import { numberSetting } from '../motion.js'

export function connectSidebar(host) {
  const num = numberSetting(host)
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const list = new MutationObserver(bind)
  let dispose
  function bind() {
    list.disconnect()
    dispose?.()
    dispose = null
    const nav = host.querySelector(':scope > :is(nav,[role=navigation])')
    if (nav) dispose = mount(nav)
    list.observe(host, { childList: true })
  }
  function mount(nav) {
    const ctrl = new AbortController()
    const listen = (el, event, fn) => el.addEventListener(event, fn, { signal: ctrl.signal })
    const duration = host.style.getPropertyValue('--menu-duration')
    const hadStyle = host.hasAttribute('style')
    const generated = []
    function button(parent) {
      const b = document.createElement('button')
      b.type = 'button'
      b.innerHTML =
        '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
      generated.push(b)
      parent.prepend(b)
      return b
    }
    const opener = host.querySelector(':scope > button') || button(host)
    const toggle = nav.querySelector('button') || button(nav)
    const original = [opener, toggle].map((b) => [b, b.getAttribute('aria-label'), b.getAttribute('aria-expanded')])
    const details = new Map()
    const caption = toggle.querySelector('span')
    const text = caption?.childNodes.length === 1 && caption.firstChild.nodeType === 3 ? caption.firstChild : null
    const originalText = text?.data
    const anchor = document.createComment('menu')
    nav.before(anchor)
    const dialog = document.createElement('dialog')
    dialog.setAttribute('aria-label', nav.getAttribute('aria-label') || 'Navigation')
    host.append(dialog)
    const marker = document.createElement('i')
    marker.setAttribute('aria-hidden', 'true')
    nav.prepend(marker)
    let mobile,
      animation,
      start,
      visible = false
    function update() {
      if (ctrl.signal.aborted) return
      const live = (visible || dialog.open) && !still.matches && !document.hidden
      mobile = innerWidth < num('breakpoint', 800, 480, 1600)
      host.toggleAttribute('data-drawer', mobile)
      host.style.setProperty('--menu-duration', (live ? num('duration', 290, 0, 2000) : 0) + 'ms')
      if (mobile !== (nav.parentNode === dialog)) {
        list.disconnect()
        if (mobile) dialog.append(nav)
        else {
          dialog.close()
          anchor.after(nav)
        }
        list.observe(host, { childList: true })
      }
      const rail = host.hasAttribute('rail')
      const label = (key, fallback) => host.getAttribute(key + '-label')?.trim() || fallback
      opener.setAttribute('aria-label', label('open', 'Open menu'))
      opener.setAttribute('aria-expanded', String(dialog.open))
      toggle.setAttribute(
        'aria-label',
        mobile
          ? label('close', 'Close menu')
          : rail
            ? label('expand', 'Expand menu')
            : label('collapse', 'Collapse menu'),
      )
      if (text && text.data !== toggle.getAttribute('aria-label')) text.data = toggle.getAttribute('aria-label')
      toggle.setAttribute('aria-expanded', String(mobile || !rail))
      const active = nav.querySelector('[aria-current]:not([aria-current=false])')
      const target = active?.offsetHeight ? active : active?.closest('details')?.querySelector('summary')
      marker.hidden = !target
      if (!live) animation?.cancel()
      if (!target) return
      const to = 'translateY(' + (target.getBoundingClientRect().top - nav.getBoundingClientRect().top) + 'px)'
      if (marker.style.transform === to) return
      const from = getComputedStyle(marker).transform
      animation?.cancel()
      marker.style.transform = to
      if (live)
        animation = marker.animate([{ transform: from }, { transform: to }], {
          duration: num('duration', 290, 0, 2000),
          easing: 'ease-out',
        })
    }
    async function close() {
      if (!dialog.open || dialog.hasAttribute('closing')) return
      dialog.setAttribute('closing', '')
      await Promise.allSettled(dialog.getAnimations().map((a) => a.finished))
      dialog.close()
      dialog.removeAttribute('closing')
    }
    function fold() {
      const rail = host.toggleAttribute('rail')
      if (rail)
        nav.querySelectorAll('details[open]').forEach((d) => {
          details.set(d, true)
          d.open = false
        })
      update()
      host.dispatchEvent(new CustomEvent('change', { detail: { rail }, bubbles: true }))
    }
    listen(opener, 'click', () => {
      dialog.showModal()
      update()
    })
    listen(toggle, 'click', () => (mobile ? close() : fold()))
    listen(dialog, 'cancel', (e) => {
      e.preventDefault()
      close()
    })
    listen(dialog, 'close', () => {
      update()
      if (mobile) opener.focus()
    })
    listen(dialog, 'click', (e) => {
      if (e.target === dialog) close()
    })
    listen(dialog, 'touchstart', (e) => (start = e.touches[0]))
    listen(dialog, 'touchend', (e) => {
      const t = e.changedTouches[0]
      if (
        start &&
        (start.clientX - t.clientX) * (host.matches(':dir(rtl)') ? -1 : 1) >
          Math.max(55, Math.abs(start.clientY - t.clientY))
      )
        close()
    })
    listen(nav, 'click', (e) => {
      if (e.target.closest('a')) close()
      if (e.target.closest('summary') && !mobile && host.hasAttribute('rail')) fold()
    })
    listen(window, 'resize', update)
    listen(still, 'change', update)
    listen(document, 'visibilitychange', update)
    const attrs = new MutationObserver(() => {
      if (!nav.contains(toggle)) bind()
      else update()
    })
    attrs.observe(host, {
      attributeFilter: [
        'rail',
        'duration',
        'breakpoint',
        'open-label',
        'close-label',
        'expand-label',
        'collapse-label',
      ],
    })
    attrs.observe(nav, { childList: true, subtree: true, attributeFilter: ['aria-current', 'open'] })
    const io = new IntersectionObserver((entries) => {
      visible = entries.at(-1).isIntersecting
      update()
    })
    io.observe(host)
    // Moving the list into the dialog changes the watched rows, so it waits for the next frame.
    let frame
    const ro = new ResizeObserver(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(update) })
    for (const row of nav.querySelectorAll('a,summary,button')) ro.observe(row)
    ro.observe(nav)
    update()
    return () => {
      ctrl.abort()
      cancelAnimationFrame(frame)
      attrs.disconnect()
      io.disconnect()
      ro.disconnect()
      animation?.cancel()
      dialog.close()
      if (nav.parentNode === dialog) anchor.after(nav)
      if (text) text.data = originalText
      for (const [d, open] of details) d.open = open
      for (const [b, label, expanded] of original) {
        if (label === null) b.removeAttribute('aria-label')
        else b.setAttribute('aria-label', label)
        if (expanded === null) b.removeAttribute('aria-expanded')
        else b.setAttribute('aria-expanded', expanded)
      }
      for (const node of [anchor, marker, dialog, ...generated]) node.remove()
      host.removeAttribute('data-drawer')
      host.style.setProperty('--menu-duration', duration)
      if (!hadStyle && !host.style.length) host.removeAttribute('style')
    }
  }
  bind()
  return () => {
    list.disconnect()
    dispose?.()
  }
}
