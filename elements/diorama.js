import {createDiorama} from '../effects/diorama/diorama.js'
import css from '../effects/diorama/diorama.css?inline'

if (globalThis.customElements && !customElements.get('rdev-diorama')) {
  customElements.define('rdev-diorama', class extends HTMLElement {
    static observedAttributes = ['tilt', 'depth']
    #effect
    constructor() {
      super()
      const root = this.attachShadow({mode:'open'})
      root.innerHTML = `<style>${css}</style><div class="viewport"><div class="scene"><div class="photo"><slot></slot></div></div></div>
        <svg aria-hidden="true" focusable="false"><defs>
          <filter x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
            <feColorMatrix in="SourceGraphic" type="saturate" values="0" result="luma"/>
            <feGaussianBlur in="luma" stdDeviation="2" edgeMode="duplicate" result="height"/>
            <feColorMatrix in="height" class="direction" result="map"/>
            <feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" result="shifted"/>
            <feMerge result="photo"><feMergeNode in="SourceGraphic"/><feMergeNode in="shifted"/></feMerge>
            <feOffset in="luma" result="side"/>
            <feComposite in="luma" in2="side" operator="arithmetic" k2="1.7" k3="-1.7" k4=".5" result="rakingLight"/>
            <feBlend in="rakingLight" in2="photo" mode="soft-light" result="relief"/>
            <feComposite in="relief" in2="SourceAlpha" operator="in"/>
          </filter>
        </defs></svg>`
    }
    connectedCallback() {
      if (!this.hasAttribute('tabindex')) this.tabIndex = 0
      this.#effect = createDiorama(this, this.shadowRoot.querySelector('.scene'))
    }
    attributeChangedCallback() { this.#effect?.update() }
    disconnectedCallback() { this.#effect?.destroy() }
  })
}
