import {addLook} from './look.js'

// Keep native fields in light DOM so labels, validation and form submission work.
export function registerFormEffect(tag, css, connect, extend = (Base) => Base, look = '') {
  if (!globalThis.customElements || customElements.get(tag)) return
  const sheets = new WeakMap()
  customElements.define(
    tag,
    extend(
      class extends HTMLElement {
        #dispose
        connectedCallback() {
          const root = this.getRootNode()
          if (!sheets.get(root)?.isConnected) {
            const sheet = this.ownerDocument.createElement('style')
            sheet.textContent = css
            ;(root.head ?? root).append(sheet)
            sheets.set(root, sheet)
            if (look) addLook(this, look)
          }
          this.#dispose = connect?.(this)
        }
        disconnectedCallback() {
          this.#dispose?.()
          this.#dispose = undefined
        }
      },
    ),
  )
}
