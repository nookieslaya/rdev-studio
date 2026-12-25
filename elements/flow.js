import {connectFlow} from '../effects/flow/flow.js'
import css from '../effects/flow/flow.css?inline'
import look from '../effects/flow/look.css?inline'
import {addLook} from './look.js'

if (globalThis.customElements && !customElements.get('rdev-flow')) {
  customElements.define('rdev-flow', class extends HTMLElement {
    #flow
    static observedAttributes = ['twist', 'wave', 'spread', 'angle', 'speed', 'style', 'class']
    constructor() {
      super()
      this.attachShadow({mode:'open'}).innerHTML = `<style>${css}</style><canvas aria-hidden="true"></canvas><slot></slot>`
    }
    connectedCallback() {
      addLook(this, look)
      this.#flow = connectFlow(this, this.shadowRoot.querySelector('canvas'))
    }
    attributeChangedCallback() { this.#flow?.update() }
    disconnectedCallback() { this.#flow?.dispose(); this.#flow = null }
  })
}
