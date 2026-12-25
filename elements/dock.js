import { connectDock } from '../effects/dock/dock.js'
import css from '../effects/dock/dock.css?inline'
import look from '../effects/dock/look.css?inline'
import {addLook} from './look.js'

if (globalThis.customElements && !customElements.get('rdev-dock')) {
  customElements.define(
    'rdev-dock',
    class extends HTMLElement {
      #effect
      constructor() {
        super()
        this.attachShadow({ mode: 'open' }).innerHTML =
          `<style>${css}</style><i part="bar"></i><div><slot></slot></div><span part="label"></span>`
      }

      connectedCallback() {
        addLook(this, look)
        this.#effect = connectDock(this)
      }
      disconnectedCallback() {
        this.#effect?.dispose()
        this.#effect = null
      }
    },
  )
}
