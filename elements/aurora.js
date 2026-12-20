import { connectAurora } from '../effects/aurora/aurora.js'
import css from '../effects/aurora/aurora.css?inline'

if (globalThis.customElements && !customElements.get('rdev-aurora')) {
  customElements.define(
    'rdev-aurora',
    class extends HTMLElement {
      #effect
      constructor() {
        super()
        this.attachShadow({ mode: 'open' }).innerHTML =
          `<style>${css}</style><canvas aria-hidden="true"></canvas><slot></slot>`
      }

      connectedCallback() {
        this.#effect = connectAurora(this)
      }
      disconnectedCallback() {
        this.#effect?.dispose()
        this.#effect = null
      }
    },
  )
}
