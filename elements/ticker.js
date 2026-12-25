import { connectTicker } from '../effects/ticker/ticker.js'
import css from '../effects/ticker/ticker.css?inline'
import look from '../effects/ticker/look.css?inline'
import {addLook} from './look.js'

if (globalThis.customElements && !customElements.get('rdev-ticker')) {
  customElements.define(
    'rdev-ticker',
    class extends HTMLElement {
      #effect
      constructor() {
        super()
        this.attachShadow({ mode: 'open' }).innerHTML =
          `<style>${css}</style><section><div><slot></slot><slot name="copies"></slot></div></section>`
      }

      connectedCallback() {
        addLook(this, look)
        this.#effect = connectTicker(this)
      }
      disconnectedCallback() {
        this.#effect?.dispose()
        this.#effect = null
      }
    },
  )
}
