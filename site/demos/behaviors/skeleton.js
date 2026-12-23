export function connect(root) {
  const skeleton = root.querySelector('rdev-skeleton'), button = root.querySelector('[data-load]')
  const name = () => { button.textContent = skeleton.hasAttribute('loading') ? 'Show the trips' : 'Load again' }
  button.onclick = () => skeleton.toggleAttribute('loading')
  const watch = new MutationObserver(name)
  watch.observe(skeleton, {attributeFilter:['loading']})
  name()
  return () => { watch.disconnect(); button.onclick = null }
}
