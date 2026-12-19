import {createRipple} from '../effects/ripple/ripple.js'
import css from '../effects/ripple/ripple.css?inline'

if (globalThis.customElements && !customElements.get('rdev-ripple')) {
  customElements.define('rdev-ripple', class extends HTMLElement {
    static observedAttributes = ['radius', 'strength']
    #effect
    constructor() {
      super()
      const root = this.attachShadow({mode:'open'})
      root.innerHTML = `<style>${css}</style>
        <div class="content"><slot></slot></div>
        <svg aria-hidden="true" focusable="false"><defs>
          <filter x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB">
            <feFlood flood-color="#808080" result="neutral"/>
            <feImage result="waveA"/>
            <feMerge result="fieldA"><feMergeNode in="neutral"/><feMergeNode in="waveA"/></feMerge>
            <feImage result="waveB"/>
            <feMerge result="fieldB"><feMergeNode in="neutral"/><feMergeNode in="waveB"/></feMerge>
            <feComposite in="fieldA" in2="fieldB" operator="arithmetic" k2="1" k3="0" result="field"/>
            <feDisplacementMap in="SourceGraphic" in2="field" xChannelSelector="R" yChannelSelector="G"/>
          </filter>
        </defs></svg>`
    }
    connectedCallback() {
      if (!this.hasAttribute('tabindex')) this.tabIndex = 0
      this.#effect = createRipple(this, this.shadowRoot)
    }
    attributeChangedCallback() { this.#effect?.update() }
    disconnectedCallback() { this.#effect?.destroy() }
  })
}
