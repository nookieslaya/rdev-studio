import { connectBeams } from '../effects/beams/beams.js'
import css from '../effects/beams/beams.css?inline'

if (globalThis.customElements && !customElements.get('rdev-beams')) {
  customElements.define(
    'rdev-beams',
    class extends HTMLElement {
      #effect
      constructor() {
        super()
        this.attachShadow({ mode: 'open' }).innerHTML =
          `<style>${css}</style><canvas hidden></canvas><slot></slot>`
      }

      connectedCallback() {
        this.#effect = connectBeams(this)
      }
      disconnectedCallback() {
        this.#effect?.dispose()
        this.#effect = null
      }
    },
  )
}
