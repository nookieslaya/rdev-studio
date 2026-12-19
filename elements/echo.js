import {createEcho} from '../effects/echo/echo.js'
import css from '../effects/echo/echo.css?inline'

if (globalThis.customElements && !customElements.get('rdev-echo')) {
  customElements.define('rdev-echo', class extends HTMLElement {
    static observedAttributes = ['radius', 'spread']
    #effect
    constructor() {
      super()
      const root = this.attachShadow({mode:'open'})
      root.innerHTML = `<style>${css}</style>
        <div class="content"><slot></slot></div>
        <svg aria-hidden="true" focusable="false"><defs>
          <filter x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB"></filter>
        </defs></svg>`
    }
    connectedCallback() {
      if (!this.hasAttribute('tabindex')) this.tabIndex = 0
      this.#effect = createEcho(this, this.shadowRoot)
    }
    attributeChangedCallback() { this.#effect?.update() }
    disconnectedCallback() { this.#effect?.destroy() }
  })
}
