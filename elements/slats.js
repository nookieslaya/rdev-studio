import {createSlats} from '../effects/slats/slats.js'
import css from '../effects/slats/slats.css?inline'

if (globalThis.customElements && !customElements.get('rdev-slats')) {
  customElements.define('rdev-slats', class extends HTMLElement {
    #cleanup
    constructor() {
      super()
      const root = this.attachShadow({mode:'open'})
      root.innerHTML = `<style>${css}</style><div class="surface"><slot></slot><button type="button" aria-pressed="false"><span class="strips" aria-hidden="true"></span><span class="whole" aria-hidden="true"></span></button></div>`
    }
    connectedCallback() { this.#cleanup = createSlats(this, this.shadowRoot.querySelector('.surface')) }
    disconnectedCallback() { this.#cleanup?.() }
  })
}
