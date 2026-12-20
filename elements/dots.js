import { connectDots } from '../effects/dots/dots.js'
import css from '../effects/dots/dots.css?inline'

if (globalThis.customElements && !customElements.get('rdev-dots')) {
  customElements.define(
    'rdev-dots',
    class extends HTMLElement {
      #effect
      constructor() {
        super()
        this.attachShadow({ mode: 'open' }).innerHTML =
          `<style>${css}</style><canvas aria-hidden="true"></canvas><slot></slot>`
      }

      connectedCallback() {
        this.#effect = connectDots(this)
      }
      disconnectedCallback() {
        this.#effect?.dispose()
        this.#effect = null
      }
    },
  )
}
