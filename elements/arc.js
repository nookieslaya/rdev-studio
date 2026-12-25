import { connectArc } from '../effects/arc/arc.js'
import css from '../effects/arc/arc.css?inline'
import look from '../effects/arc/look.css?inline'
import {addLook} from './look.js'

if (globalThis.customElements && !customElements.get('rdev-arc')) {
  customElements.define(
    'rdev-arc',
    class extends HTMLElement {
      #effect
      constructor() {
        super()
        this.attachShadow({ mode: 'open' }).innerHTML =
          `<style>${css}</style><div tabindex="0"><slot></slot></div><span role="status"></span>`
      }

      connectedCallback() {
        addLook(this, look)
        this.#effect = connectArc(this)
      }
      disconnectedCallback() {
        this.#effect?.dispose()
        this.#effect = null
      }
    },
  )
}
