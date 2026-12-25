import { connectStack } from '../effects/stack/stack.js'
import css from '../effects/stack/stack.css?inline'
import look from '../effects/stack/look.css?inline'
import {addLook} from './look.js'

if (globalThis.customElements && !customElements.get('rdev-stack')) {
  customElements.define(
    'rdev-stack',
    class extends HTMLElement {
      #effect
      constructor() {
        super()
        this.attachShadow({ mode: 'open' }).innerHTML =
          `<style>${css}</style><slot aria-hidden="true"></slot><button type="button"></button><div role="status" aria-atomic="true"></div>`
      }

      connectedCallback() {
        addLook(this, look)
        this.#effect = connectStack(this)
      }
      disconnectedCallback() {
        this.#effect?.dispose()
        this.#effect = null
      }
    },
  )
}
