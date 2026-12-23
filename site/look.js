// The visitor chooses the look of the site. A small script in the page head applies it before the first paint.
export const looks = {block:'Flat, strong colors', soft:'Pale colors, round corners', night:'Dark'}
const root = document.documentElement
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export const currentLook = () => root.dataset.look ?? 'block'

function apply(name) {
  if (name === 'block') delete root.dataset.look
  else root.dataset.look = name
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(root).getPropertyValue('--deep').trim())
  for (const button of document.querySelectorAll('.look button')) {
    const chosen = button.value === name
    if (chosen === (button.getAttribute('aria-pressed') === 'true')) continue
    if (chosen && customElements.get('rdev-segment')) button.click()
    else button.setAttribute('aria-pressed', chosen)
  }
}
export function setLook(name) {
  if (!Object.hasOwn(looks, name) || name === currentLook()) return
  try { localStorage.setItem('rdev-look', name) } catch {}
  if (document.startViewTransition && !reduced.matches) document.startViewTransition(() => apply(name))
  else apply(name)
}
export function connectLook() {
  for (const segment of document.querySelectorAll('.look rdev-segment')) segment.addEventListener('change', event => setLook(event.detail.value))
  apply(currentLook())
  // Another tab changed the look.
  addEventListener('storage', event => { if (event.key === 'rdev-look') apply(Object.hasOwn(looks, event.newValue ?? '') ? event.newValue : 'block') })
}
