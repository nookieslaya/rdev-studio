import {connectGlow} from '../effects/glow/glow.js'
import css from '../effects/glow/glow.css?inline'
import look from '../effects/glow/look.css?inline'
import {addLook} from './look.js'

if (globalThis.customElements && !customElements.get('rdev-glow')) {
  customElements.define('rdev-glow', class extends HTMLElement {
    #dispose
    constructor() {
      super()
      this.attachShadow({mode:'open'}).innerHTML = `<style>${css}</style><slot></slot><div class="light" aria-hidden="true"><div class="reach"></div></div>`
    }
    connectedCallback() {
      addLook(this, look)
      this.#dispose = connectGlow(this, this.shadowRoot.querySelector('.light'))
    }
    disconnectedCallback() { this.#dispose?.() }
  })
}
