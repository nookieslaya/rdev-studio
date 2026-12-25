import { connectFluid } from '../effects/fluid/fluid.js'
import css from '../effects/fluid/fluid.css?inline'
import look from '../effects/fluid/look.css?inline'
import {addLook} from './look.js'

if (globalThis.customElements && !customElements.get('rdev-fluid')) {
  customElements.define(
    'rdev-fluid',
    class extends HTMLElement {
      #effect
      constructor() {
        super()
        this.attachShadow({ mode: 'open' }).innerHTML =
          `<style>${css}</style><canvas hidden></canvas><slot></slot>`
      }

      connectedCallback() {
        addLook(this, look)
        this.#effect = connectFluid(this)
      }
      disconnectedCallback() {
        this.#effect?.dispose()
        this.#effect = null
      }
    },
  )
}
