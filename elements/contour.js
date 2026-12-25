import { connectContour } from '../effects/contour/contour.js'
import css from '../effects/contour/contour.css?inline'
import look from '../effects/contour/look.css?inline'
import {addLook} from './look.js'

if (globalThis.customElements && !customElements.get('rdev-contour')) {
  customElements.define(
    'rdev-contour',
    class extends HTMLElement {
      #effect
      constructor() {
        super()
        this.attachShadow({ mode: 'open' }).innerHTML =
          `<style>${css}</style><canvas aria-hidden="true"></canvas><slot></slot>`
      }

      connectedCallback() {
        addLook(this, look)
        this.#effect = connectContour(this)
      }
      disconnectedCallback() {
        this.#effect?.dispose()
        this.#effect = null
      }
    },
  )
}
