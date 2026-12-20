import { connectRotor } from '../effects/rotor/rotor.js'
import css from '../effects/rotor/rotor.css?inline'

if (globalThis.customElements && !customElements.get('rdev-rotor')) {
  customElements.define(
    'rdev-rotor',
    class extends HTMLElement {
      #effect
      constructor() {
        super()
        this.attachShadow({ mode: 'open' }).innerHTML =
          `<style>${css}</style><span></span><div aria-hidden="true"><i></i><i></i></div>`
      }

      connectedCallback() {
        this.#effect = connectRotor(this)
      }
      next() {
        this.#effect?.next()
      }
      play() {
        this.#effect?.play()
      }
      disconnectedCallback() {
        this.#effect?.dispose()
        this.#effect = null
      }
    },
  )
}
