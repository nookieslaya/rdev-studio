export function connect(root) {
  const host = root.querySelector('rdev-transition')
  const button = root.querySelector('.rift button')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const change = () => { host.classList.toggle('compact') }
  let active
  const stop = () => active?.skipTransition()
  reduced.addEventListener('change', stop)
  document.addEventListener('visibilitychange', stop)
  button.onclick = () => {
    if (!document.startViewTransition || reduced.matches) return change()
    active = document.startViewTransition(change)
  }
  return () => {
    stop()
    reduced.removeEventListener('change', stop)
    document.removeEventListener('visibilitychange', stop)
    button.onclick = null
  }
}
