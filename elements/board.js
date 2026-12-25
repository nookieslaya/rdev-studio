import {connectBoard} from '../effects/board/board.js'
import css from '../effects/board/board.css?inline'

if (globalThis.customElements && !customElements.get('rdev-board')) {
  customElements.define('rdev-board', class extends HTMLElement {
    #dispose
    constructor() {
      super()
      // The words stay in the page for assistive technology; the plates are a picture of them.
      this.attachShadow({mode:'open', slotAssignment:'manual'}).innerHTML = `<style>${css}</style><div class="words"><slot></slot></div><div class="plates" part="plates" aria-hidden="true"></div>`
    }
    get index() { return Number(this.getAttribute('index')) || 0 }
    set index(value) { this.setAttribute('index', value) }
    connectedCallback() {
      if (Object.hasOwn(this, 'index')) { const {index} = this; delete this.index; this.index = index }
      this.#dispose = connectBoard(this)
    }
    disconnectedCallback() { this.#dispose?.(); this.#dispose = null }
  })
}
