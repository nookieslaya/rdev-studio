import {createRaster} from '../effects/raster/raster.js'
import styles from '../effects/raster/raster.css?inline'

if (globalThis.customElements && !customElements.get('rdev-raster')) {
  customElements.define('rdev-raster', class extends HTMLElement {
    static observedAttributes = ['radius', 'cell']
    #effect
    constructor() {
      super()
      const root = this.attachShadow({mode: 'open'})
      root.innerHTML = `<style>${styles}</style><div class="surface"><slot></slot><canvas aria-hidden="true"></canvas></div>`
      root.querySelector('slot').addEventListener('slotchange', () => this.#effect?.update())
    }
    connectedCallback() {
      if (!this.hasAttribute('tabindex')) this.tabIndex = 0
      this.#effect = createRaster(this, this.shadowRoot.querySelector('canvas'))
    }
    attributeChangedCallback() { this.#effect?.update() }
    disconnectedCallback() { this.#effect?.destroy() }
  })
}
