import { connectBeams } from '../effects/beams/beams.js'
import css from '../effects/beams/beams.css?inline'
import look from '../effects/beams/look.css?inline'
import {addLook} from './look.js'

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
        addLook(this, look)
        this.#effect = connectBeams(this)
      }
      disconnectedCallback() {
        this.#effect?.dispose()
        this.#effect = null
      }
    },
  )
}
