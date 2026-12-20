import { connectSwell } from '../effects/swell/swell.js'
import css from '../effects/swell/swell.css?inline'

if (globalThis.customElements && !customElements.get('rdev-swell')) {
  customElements.define(
    'rdev-swell',
    class extends HTMLElement {
      #effect
      constructor() {
        super()
        this.attachShadow({ mode: 'open' }).innerHTML =
          `<style>${css}</style><small></small><div aria-hidden="true"></div>`
      }
      play() {
        this.#effect?.play()
      }
      connectedCallback() {
        this.#effect = connectSwell(this)
      }
      disconnectedCallback() {
        this.#effect?.dispose()
        this.#effect = null
      }
    },
  )
}
