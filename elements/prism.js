import {createPrism} from '../effects/prism/prism.js'
import styles from '../effects/prism/prism.css?inline'

if (globalThis.customElements && !customElements.get('rdev-prism')) {
  customElements.define('rdev-prism', class extends HTMLElement {
    static observedAttributes = ['band', 'depth', 'angle', 'preview', 'no-spectrum']
    #effect
    constructor() {
      super()
      const root = this.attachShadow({mode: 'open'})
      root.innerHTML = `<style>${styles}</style><div class="surface"><slot></slot><canvas aria-hidden="true"></canvas></div>`
      root.querySelector('slot').addEventListener('slotchange', () => this.#effect?.refresh())
    }
    connectedCallback() {
      if (!this.hasAttribute('tabindex')) this.tabIndex = 0
      this.#effect = createPrism(this, this.shadowRoot.querySelector('canvas'))
    }
    attributeChangedCallback() { this.#effect?.refresh() }
    disconnectedCallback() { this.#effect?.destroy() }
  })
}
