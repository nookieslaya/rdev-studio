export function setup(host, on, preference, number, set, id) {
  const menu = host.lastElementChild, button = host.querySelector('button')
  if (!menu || !button || menu.contains(button)) return
  const native = !!menu.showPopover
  set(menu,{role:'menu',id:menu.id || id,hidden:'',...(native ? {popover:'manual'} : {})})
  set(button,{id:button.id || id+'-button','aria-haspopup':'menu','aria-expanded':false,'aria-controls':menu.id})
  set(menu,{'aria-labelledby':button.id})
  const items = [...menu.querySelectorAll('button,a[href]')]
  items.forEach(item => set(item,{role:'menuitem',tabindex:-1}))
  const anchored = native && CSS.supports('position-area: bottom span-left') && CSS.supports('position-try-fallbacks: flip-block')
  if (anchored) {
    set(button,{style:(button.style.cssText || '')+';anchor-name:--'+id})
    set(menu,{style:menu.style.cssText+';position-anchor:--'+id,'data-anchor':''})
  } else set(menu,{style:menu.style.cssText})
  function position() {
    if (menu.hidden || anchored) return
    const r = button.getBoundingClientRect()
    const x = host.getAttribute('align') === 'start' ? r.left : r.right-menu.offsetWidth
    menu.style.left = Math.max(6,Math.min(x,innerWidth-menu.offsetWidth-6))+'px'
    menu.style.top = Math.max(6,r.bottom+menu.offsetHeight+6 > innerHeight ? r.top-menu.offsetHeight-6 : r.bottom+6)+'px'
  }
  function close(back = false) {
    if (menu.hidden) return
    if (native && menu.matches(":popover-open")) menu.hidePopover()
    menu.hidden = true
    button.setAttribute('aria-expanded',false)
    if (back) button.focus({preventScroll:true})
  }
  function open(last = false) {
    menu.hidden = false
    if (native) menu.showPopover()
    position()
    button.setAttribute('aria-expanded',true)
    items.filter(i => !i.disabled).at(last ? -1 : 0)?.focus({preventScroll:true})
  }
  on(button,'click',() => menu.hidden ? open() : close(true))
  on(host,'keydown',e => {
    const active = items.filter(i => !i.disabled)
    const n = active.length, j = active.indexOf(e.target)
    if (e.key === 'Escape' && !menu.hidden) { e.preventDefault(); close(true); return }
    if (e.key === 'Tab') return close(true)
    const next = {ArrowDown:(j+1)%n,ArrowUp:(j+n-1)%n,Home:0,End:n-1}[e.key]
    if (active[next]) {
      e.preventDefault()
      if (menu.hidden) open(e.key === 'ArrowUp' || e.key === 'End')
      else active[next].focus()
    }
  })
  on(menu,'click',e => { if (e.target.closest('[role=menuitem]')) close(true) })
  const outside = e => { if (!host.contains(e.target)) close() }
  on(document,'pointerdown',outside,{capture:true})
  on(document,'focusin',outside,{capture:true})
  if (!anchored) { on(window,'resize',position); on(document,'scroll',position,{capture:true}) }
  return () => close()
}
