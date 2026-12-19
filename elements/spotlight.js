import {createSpotlight} from '../effects/spotlight/spotlight.js'
import styles from '../effects/spotlight/spotlight.css?inline'

if (globalThis.customElements && !customElements.get('rdev-spotlight')) {
  customElements.define('rdev-spotlight', class extends HTMLElement {
    #cleanup
    connectedCallback() {
      const root = this.getRootNode()
      if (!root.querySelector('style[data-rdev-spotlight]')) {
        const style = this.ownerDocument.createElement('style')
        style.setAttribute('data-rdev-spotlight', '')
        style.textContent = styles.replaceAll('.spotlight-text', ':is(rdev-spotlight, flux-spotlight)') + '\n:is(flux-spotlight,rdev-spotlight):not([hidden]) { display: block; }'
        ;(root.head || root).append(style)
      }
      if (!this.hasAttribute('tabindex')) this.tabIndex = 0
      this.#cleanup = createSpotlight(this)
    }
    disconnectedCallback() {
      this.#cleanup?.()
    }
  })
}

if (globalThis.customElements && !customElements.get('flux-spotlight')) {
  const Component = customElements.get('rdev-spotlight')
  customElements.define('flux-spotlight', class extends Component {})
}
