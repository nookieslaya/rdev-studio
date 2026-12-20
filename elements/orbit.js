import { connectOrbit } from '../effects/orbit/orbit.js'
import css from '../effects/orbit/orbit.css?inline'

if (globalThis.customElements && !customElements.get('rdev-orbit')) {
  customElements.define(
    'rdev-orbit',
    class extends HTMLElement {
      #effect
      constructor() {
        super()
        this.attachShadow({ mode: 'open' }).innerHTML =
          `<style>${css}</style><slot></slot><span part="light" aria-hidden="true"><canvas></canvas></span>`
      }

      connectedCallback() {
        this.#effect = connectOrbit(this)
      }
      disconnectedCallback() {
        this.#effect?.dispose()
        this.#effect = null
      }
    },
  )
}
