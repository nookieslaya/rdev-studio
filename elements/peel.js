import {connectPeel} from '../effects/peel/peel.js'
import styles from '../effects/peel/peel.css?inline'

if (globalThis.customElements && !customElements.get('rdev-peel')) {
  globalThis.CSS?.registerProperty?.({name:'--rdev-peel-length', syntax:'<length>', inherits:true, initialValue:'0px'})
  customElements.define('rdev-peel', class extends HTMLElement {
    #dispose
    constructor() {
      super()
      this.attachShadow({mode:'open'}).innerHTML = `<style>${styles}</style><div class="surface">
        <div class="back" aria-hidden="true" inert><slot name="back"></slot></div>
        <div class="front"><slot></slot></div><div class="fold" aria-hidden="true"></div></div>`
    }
    connectedCallback() {
      if (!this.hasAttribute('tabindex')) this.tabIndex = 0
      this.#dispose = connectPeel(this, this.shadowRoot.querySelector('.surface'))
    }
    disconnectedCallback() { this.#dispose?.() }
  })
}
