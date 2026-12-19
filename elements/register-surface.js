export function registerSurface(tag, css, layers, connect) {
  if (!globalThis.customElements || customElements.get(tag)) return
  customElements.define(tag, class extends HTMLElement {
    #dispose
    constructor() {
      super()
      this.attachShadow({mode:'open'}).innerHTML = `<style>${css}</style><div class="surface"><div class="content"><slot></slot></div>${layers}</div>`
    }
    connectedCallback() {
      if (!this.hasAttribute('tabindex')) this.tabIndex = 0
      this.#dispose = connect?.(this, this.shadowRoot.querySelector('.surface'))
    }
    disconnectedCallback() { this.#dispose?.() }
  })
}
