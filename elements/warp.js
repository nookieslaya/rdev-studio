import { connectWarp } from '../effects/warp/warp.js'
import css from '../effects/warp/warp.css?inline'
import look from '../effects/warp/look.css?inline'
import {addLook} from './look.js'

if (globalThis.customElements && !customElements.get('rdev-warp')) {
  customElements.define(
    'rdev-warp',
    class extends HTMLElement {
      #effect
      constructor() {
        super()
        this.attachShadow({ mode: 'open' }).innerHTML =
          `<style>${css}</style><canvas aria-hidden="true"></canvas><slot></slot>`
      }

      connectedCallback() {
        addLook(this, look)
        this.#effect = connectWarp(this)
      }
      disconnectedCallback() {
        this.#effect?.dispose()
        this.#effect = null
      }
    },
  )
}
