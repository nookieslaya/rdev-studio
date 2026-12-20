import { connectBubble } from '../effects/bubble/bubble.js'
import css from '../effects/bubble/bubble.css?inline'

if (globalThis.customElements && !customElements.get('rdev-bubble')) {
  customElements.define(
    'rdev-bubble',
    class extends HTMLElement {
      #effect
      constructor() {
        super()
        this.attachShadow({ mode: 'open' }).innerHTML =
          `<style>${css}</style><svg aria-hidden="true"><filter id="goo" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="4"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 20 -9"/></filter><g filter="url(#goo)"><line/><rect/><rect/><circle/><circle/></g></svg><slot></slot>`
      }

      connectedCallback() {
        this.#effect = connectBubble(this)
      }
      disconnectedCallback() {
        this.#effect?.dispose()
        this.#effect = null
      }
    },
  )
}
