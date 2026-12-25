import {connectCardFan} from '../effects/card-fan/card-fan.js'
import css from '../effects/card-fan/card-fan.css?inline'
import look from '../effects/card-fan/look.css?inline'
import {addLook} from './look.js'

if (globalThis.customElements && !customElements.get('rdev-card-fan')) {
  customElements.define('rdev-card-fan', class extends HTMLElement {
    #dispose
    constructor() {
      super()
      this.attachShadow({mode:'open'}).innerHTML = `<style>${css}</style><div class="glow" part="glow" aria-hidden="true"></div><div class="fan"></div>`
    }
    connectedCallback() {
      addLook(this, look)
      this.#dispose = connectCardFan(this, this.shadowRoot.querySelector('.fan'), this.shadowRoot.querySelector('.glow'))
    }
    disconnectedCallback() { this.#dispose?.() }
  })
}
