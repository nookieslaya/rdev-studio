import {createFragment} from '../effects/fragment/fragment.js'
import styles from '../effects/fragment/fragment.css?inline'

if (globalThis.customElements && !customElements.get('rdev-fragment')) {
  customElements.define('rdev-fragment', class extends HTMLElement {
    static observedAttributes = ['gap', 'rotation', 'speed', 'no-glow', 'no-lightning', 'paused']
    #button
    #effect
    #observer = new MutationObserver(() => this.#syncImage())

    constructor() {
      super()
      const root = this.attachShadow({mode: 'open'})
      root.innerHTML = `<style>${styles}
        :host { display: inline-block; width: min(100%, 264px); }
        :host([hidden]), [hidden] { display: none; }
        ::slotted(img) { max-width: 100%; height: auto; }
        .fragment-card { width: 100%; aspect-ratio: var(--image-ratio, 1); }
      </style><slot></slot><button type="button" aria-pressed="false" hidden></button>`
      this.#button = root.querySelector('button')
      root.querySelector('slot').addEventListener('slotchange', () => this.#syncImage())
    }

    connectedCallback() {
      this.addEventListener('load', this.#syncImage, true)
      this.addEventListener('error', this.#syncImage, true)
      this.#observer.observe(this, {subtree: true, childList: true, attributes: true, attributeFilter: ['src', 'srcset', 'sizes', 'alt', 'aria-label']})
      this.#syncImage()
    }

    #syncImage = () => {
      if (!this.isConnected) return
      const img = this.querySelector('img')
      const ready = img?.complete && img.naturalWidth > 0
      this.shadowRoot.querySelector('slot').hidden = !!ready
      this.#button.hidden = !ready
      if (!ready) {
        this.#effect?.destroy()
        this.#effect = null
        return
      }
      const url = img.currentSrc || img.src
      this.#button.style.setProperty('--fragment-image', 'url(' + JSON.stringify(url) + ')')
      this.#button.style.setProperty('--image-ratio', img.naturalWidth + ' / ' + img.naturalHeight)
      this.#button.setAttribute('aria-label', this.getAttribute('aria-label') || img.alt || 'Join the photo pieces')
      if (!this.#effect) {
        this.#effect = createFragment(this.#button)
        this.attributeChangedCallback()
      }
    }

    attributeChangedCallback() {
      const number = (name, fallback) => {
        const raw = this.getAttribute(name)
        const value = Number(raw)
        return raw?.trim() && Number.isFinite(value) && value >= 0 ? value : fallback
      }
      this.#effect?.update({
        gap: number('gap', 24), rotation: number('rotation', 12), speed: number('speed', 650),
        glow: !this.hasAttribute('no-glow'), lightning: !this.hasAttribute('no-lightning'),
        animate: !this.hasAttribute('paused')
      })
    }

    disconnectedCallback() {
      this.#observer.disconnect()
      this.removeEventListener('load', this.#syncImage, true)
      this.removeEventListener('error', this.#syncImage, true)
      this.#effect?.destroy()
      this.#effect = null
    }
  })
}

if (globalThis.customElements && !customElements.get('flux-fragment')) {
  const Component = customElements.get('rdev-fragment')
  customElements.define('flux-fragment', class extends Component {})
}
