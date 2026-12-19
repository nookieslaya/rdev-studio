import {connectGlow} from '../effects/glow/glow.js'
import css from '../effects/glow/glow.css?inline'

if (globalThis.customElements && !customElements.get('rdev-glow')) {
  customElements.define('rdev-glow', class extends HTMLElement {
    #dispose
    constructor() {
      super()
      this.attachShadow({mode:'open'}).innerHTML = `<style>${css}</style><slot></slot><div class="light" aria-hidden="true"><div class="reach"></div></div>`
    }
    connectedCallback() { this.#dispose = connectGlow(this, this.shadowRoot.querySelector('.light')) }
    disconnectedCallback() { this.#dispose?.() }
  })
}
