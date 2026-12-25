import { connectBadge } from '../effects/badge/badge.js'
import css from '../effects/badge/badge.css?inline'
import look from '../effects/badge/look.css?inline'
import {addLook} from './look.js'

if (globalThis.customElements && !customElements.get('rdev-badge')) {
  customElements.define(
    'rdev-badge',
    class extends HTMLElement {
      #effect
      constructor() {
        super()
        this.attachShadow({ mode: 'open' }).innerHTML =
          `<style>${css}</style><svg aria-hidden="true"><path part="strap"/><path id="rope" fill="none"/><text><textPath href="#rope"></textPath></text></svg><div part="card" tabindex="0"><i part="clip"></i><article><slot></slot></article><article inert style="visibility:hidden"><slot name="back"></slot></article></div>`
      }

      connectedCallback() {
        addLook(this, look)
        this.#effect = connectBadge(this)
      }
      disconnectedCallback() {
        this.#effect?.dispose()
        this.#effect = null
      }
    },
  )
}
