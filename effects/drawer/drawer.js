export function setup(host, on, preference, number, set, id) {
  const dialog = host.querySelector(':scope > dialog')
  if (!dialog) return
  set(dialog,{id:dialog.id || id})
  host.querySelectorAll('[data-open-drawer]').forEach(b =>
    set(b,{'aria-haspopup':'dialog','aria-controls':dialog.id}))
  let opener, outside
  const beyond = e => {
    const r = dialog.getBoundingClientRect()
    return e.target === dialog && (e.clientX < r.left || e.clientX >= r.right || e.clientY < r.top || e.clientY >= r.bottom)
  }
  on(host,'click',e => {
    const b = e.target.closest('[data-open-drawer]')
    if (b && !dialog.open) {
      opener = b
      dialog.showModal()
    } else if (e.target.closest('[data-close]') || (outside && beyond(e))) dialog.close()
    outside = false
  })
  on(dialog,'pointerdown',e => { outside = beyond(e) })
  on(dialog,'close',() => {
    if (!dialog.open && opener?.isConnected) opener.focus({preventScroll:true})
  })
  return () => { if (dialog.open) dialog.close() }
}
