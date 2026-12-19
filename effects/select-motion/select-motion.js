// Install the effect once per document or shadow root, including after a move.
export function registerSelectMotion(css) {
  if (!globalThis.customElements || customElements.get('rdev-select-motion')) return
  const styles = new WeakMap()
  customElements.define('rdev-select-motion', class extends HTMLElement {
    connectedCallback() {
      const root = this.getRootNode()
      if (styles.get(root)?.isConnected) return
      const style = this.ownerDocument.createElement('style')
      style.textContent = css
      ;(root.head ?? root).append(style)
      styles.set(root, style)
    }
  })
}
