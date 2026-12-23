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
      // Every element has a read-only `prefix`. Vue sets properties, so here it writes the attribute.
      get prefix() {
        return this.getAttribute('prefix')
      }
      set prefix(value) {
        value == null ? this.removeAttribute('prefix') : this.setAttribute('prefix', value)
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
