import {connectAperture} from '../effects/aperture/aperture.js'
import css from '../effects/aperture/aperture.css?inline'

if (globalThis.customElements && !customElements.get('rdev-aperture')) {
  customElements.define('rdev-aperture', class extends HTMLElement {
    static observedAttributes = ['aria-label']
    #dispose
    constructor() {
      super()
      this.attachShadow({mode:'open'}).innerHTML = `<style>${css}</style><button type="button" aria-label="Show the second photo" aria-pressed="false">
        <slot></slot><span class="back"><slot name="back"></slot></span>
        <svg aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="steel" gradientUnits="userSpaceOnUse" x1="20" y1="70" x2="83" y2="-8">
              <stop stop-color="#141719"/><stop offset=".49" stop-color="#303438"/>
              <stop offset=".8" stop-color="#25292c"/><stop offset="1" stop-color="#16181b"/>
            </linearGradient>
            <path id="leaf"/><path id="lip"/>
          </defs>
          <g class="mechanism">${Array.from({length:6}, (_, i) =>
            `<g transform="rotate(${60*i})"><use href="#leaf" class="leaf"/><use href="#lip" class="lip"/></g>`).join('')}</g>
        </svg></button>`
      this.shadowRoot.addEventListener('slotchange', () => this.#describe())
    }
    connectedCallback() {
      this.#describe()
      this.#dispose = connectAperture(this, this.shadowRoot.querySelector('button'))
    }
    attributeChangedCallback() { this.#describe() }
    // The label names both photos, because a button hides the alt text of its content in some browsers.
    #describe() {
      const front = this.querySelector('img:not([slot])')?.alt
      const back = this.querySelector('img[slot=back]')?.alt
      const label = [front, back ? `Show the second photo: ${back}` : 'Show the second photo'].filter(Boolean).join('. ')
      this.shadowRoot.querySelector('button').setAttribute('aria-label', this.getAttribute('aria-label') || label)
    }
    disconnectedCallback() { this.#dispose?.() }
  })
}
