import {connectAutoplay} from '../effects/autoplay/autoplay.js'
import css from '../effects/autoplay/autoplay.css?inline'
import look from '../effects/autoplay/look.css?inline'
import {addLook} from './look.js'

if (globalThis.customElements && !customElements.get('rdev-autoplay')) {
  customElements.define('rdev-autoplay', class extends HTMLElement {
    #dispose
    static observedAttributes = ['label']
    constructor() {
      super()
      this.attachShadow({mode:'open'}).innerHTML = `<style>${css}</style><slot></slot>
        <div part="pointer" aria-hidden="true" hidden>
          <svg width="20" height="23" viewBox="0 0 20 23"><path d="M2 2L18 14L10 15L6 21Z" fill="currentColor" stroke="white" stroke-width="1.5" stroke-linejoin="round"/></svg>
          <span part="label">rdev</span>
        </div>`
    }
    attributeChangedCallback() { this.shadowRoot.querySelector('span').textContent = this.getAttribute('label') || 'rdev' }
    connectedCallback() {
      addLook(this, look)
      this.#dispose = connectAutoplay(this, this.shadowRoot.querySelector('div'))
    }
    disconnectedCallback() { this.#dispose?.() }
  })
}
