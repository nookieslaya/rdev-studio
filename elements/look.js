const sheets = new WeakMap()
// Ready sections dress the elements inside them on their own.
const ready = ['heroes', 'features', 'pricing', 'testimonials', 'galleries', 'faq', 'contact', 'call-to-action', 'company', 'club', 'shop', 'desk'].map(name => `rdev-${name} *`).join()

// The finished look goes first in the page, so any later rule of the same strength wins over it.
export function addLook(host, css) {
  const root = host.getRootNode()
  if (!sheets.has(root)) sheets.set(root, new Map())
  const own = sheets.get(root)
  if (own.get(css)?.isConnected) return
  const sheet = host.ownerDocument.createElement('style')
  sheet.textContent = css.replaceAll('.section *', '.section *,' + ready)
  ;(root.head ?? root).prepend(sheet)
  own.set(css, sheet)
}
