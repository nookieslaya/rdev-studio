// One element per document owns the root variables and the transitions.
let owner

export function setup(host, on, reduced, setting) {
  if (owner?.isConnected) return
  owner = host
  const root = document.documentElement
  const previous = ['--transition-time','--rdev-page-rise'].map(key =>
    [key, root.style.getPropertyValue(key), root.style.getPropertyPriority(key)])
  const sync = () => {
    root.style.setProperty('--transition-time', setting('duration', 300, 0, 1000) + 'ms')
    root.style.setProperty('--rdev-page-rise', getComputedStyle(host).getPropertyValue('--transition-rise'))
  }
  sync()
  const changes = new MutationObserver(sync)
  changes.observe(host, {attributes:true, attributeFilter:['duration', 'style', 'class']})
  const active = new Set()
  function check() {
    if (document.hidden || reduced.matches)
      for (const transition of active) transition.skipTransition()
  }
  function watch({viewTransition}) {
    if (!viewTransition) return
    active.add(viewTransition)
    const done = () => active.delete(viewTransition)
    viewTransition.finished.then(done, done)
    check()
  }
  on(window, 'pagereveal', watch)
  on(window, 'pageswap', event => { if (reduced.matches) event.viewTransition?.skipTransition() })
  on(document, 'visibilitychange', check)
  on(reduced, 'change', check)
  return () => {
    changes.disconnect()
    for (const transition of active) transition.skipTransition()
    active.clear()
    for (const [key, value, priority] of previous) root.style.setProperty(key, value, priority)
    if (owner === host) owner = null
  }
}
