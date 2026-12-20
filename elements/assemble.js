import { connectAssemble } from '../effects/assemble/assemble.js'
import css from '../effects/assemble/assemble.css?inline'

if (globalThis.customElements && !customElements.get('rdev-assemble')) {
  customElements.define(
    'rdev-assemble',
    class extends HTMLElement {
      #effect
      constructor() {
        super()
        this.attachShadow({ mode: 'open' }).innerHTML =
          `<style>${css}</style><div id="read"></div><div aria-hidden="true" part="text"></div>`
      }
      play() {
        this.#effect?.play()
      }
      connectedCallback() {
        this.#effect = connectAssemble(this)
      }
      disconnectedCallback() {
        this.#effect?.dispose()
        this.#effect = null
      }
    },
  )
}
