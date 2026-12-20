import { connectCounter } from '../effects/counter/counter.js'
import css from '../effects/counter/counter.css?inline'

if (globalThis.customElements && !customElements.get('rdev-counter')) {
  customElements.define(
    'rdev-counter',
    class extends HTMLElement {
      #effect
      constructor() {
        super()
        this.attachShadow({ mode: 'open' }).innerHTML =
          `<style>${css}</style><div id="read"></div><div aria-hidden="true" part="text"></div>`
      }
      play() {
        this.#effect?.play()
      }
      connectedCallback() {
        this.#effect = connectCounter(this)
      }
      disconnectedCallback() {
        this.#effect?.dispose()
        this.#effect = null
      }
    },
  )
}
