import {connectLenticular} from '../effects/lenticular/lenticular.js'
import css from '../effects/lenticular/lenticular.css?inline'

if (globalThis.customElements && !customElements.get('rdev-lenticular')) {
  customElements.define('rdev-lenticular', class extends HTMLElement {
    static observedAttributes = ['orientation']
    #dispose
    constructor() {
      super()
      this.attachShadow({mode:'open'}).innerHTML = `<style>${css}</style>
        <div class="frame"><div class="print" style="--pitch:clamp(2px,var(--lenticular-pitch, 6px),24px)">
          <slot></slot><div class="reverse"><slot name="back"></slot></div>
          <div class="foil" aria-hidden="true"></div></div>
          <input type="range" min="0" max="100" value="0" aria-label="Viewing angle">
        </div>`
    }
    attributeChangedCallback(name, previous, current) {
      if (previous === current) return
      this.shadowRoot.querySelector('input').setAttribute('aria-orientation', this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal')
    }
    connectedCallback() {
      this.#dispose = connectLenticular(this, this.shadowRoot.querySelector('.print'), this.shadowRoot.querySelector('input'))
    }
    disconnectedCallback() { this.#dispose?.() }
  })
}
