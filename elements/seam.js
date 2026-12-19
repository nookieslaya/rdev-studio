import {connectSeam} from '../effects/seam/seam.js'
import styles from '../effects/seam/seam.css?inline'

if (globalThis.customElements && !customElements.get('rdev-seam')) {
  customElements.define('rdev-seam', class extends HTMLElement {
    #dispose
    constructor() {
      super()
      this.attachShadow({mode: 'open'}).innerHTML = `<style>${styles}</style><slot></slot>
        <svg aria-hidden="true" focusable="false"><path pathLength="1"/><path class="seam-wave"/></svg>`
    }
    connectedCallback() { this.#dispose = connectSeam(this) }
    disconnectedCallback() { this.#dispose?.() }
  })
}
