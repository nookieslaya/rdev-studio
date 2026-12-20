export function connect(root) {
  const menu = root.querySelector('rdev-sidebar')
  function highlight(event) {
    const link = event.target.closest('nav a')
    if (!link || event.metaKey || event.ctrlKey) return
    menu.querySelector('[aria-current]')?.removeAttribute('aria-current')
    link.setAttribute('aria-current', 'location')
  }
  menu.addEventListener('click', highlight)
  return () => menu.removeEventListener('click', highlight)
}
