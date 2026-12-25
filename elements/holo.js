import {connectHolo} from '../effects/holo/holo.js'
import css from '../effects/holo/holo.css?inline'
import look from '../effects/holo/look.css?inline'
import {addLook} from './look.js'

if (globalThis.customElements && !customElements.get('rdev-holo')) {
  customElements.define('rdev-holo', class extends HTMLElement {
    static observedAttributes = ['pattern', 'tilt']
    #effect
    constructor() {
      super()
      this.attachShadow({mode:'open'}).innerHTML = `<style>${css}</style><div class="viewport"><div class="card" part="card"><slot></slot><div class="foil" part="foil" aria-hidden="true"><div></div></div><div class="glare" part="glare" aria-hidden="true"></div></div></div>`
    }
    connectedCallback() {
        addLook(this, look)
      if (!this.hasAttribute('tabindex')) this.tabIndex = 0
      this.#effect = connectHolo(this, this.shadowRoot.querySelector('.card'))
    }
    attributeChangedCallback() { this.#effect?.update() }
    // Point the light from code. Both values run from -1 to 1, with 0 in the middle.
    aim(x, y) { this.#effect?.aim(x, y) }
    rest() { this.#effect?.rest() }
    disconnectedCallback() { this.#effect?.destroy(); this.#effect = null }
  })
}
