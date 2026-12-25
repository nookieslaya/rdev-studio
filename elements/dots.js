import { connectDots } from '../effects/dots/dots.js'
import css from '../effects/dots/dots.css?inline'
import look from '../effects/dots/look.css?inline'
import {addLook} from './look.js'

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
        addLook(this, look)
        this.#effect = connectDots(this)
      }
      disconnectedCallback() {
        this.#effect?.dispose()
        this.#effect = null
      }
    },
  )
}
