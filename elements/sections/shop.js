import {registerFormEffect} from '../register-form.js'
import {connectShop} from '../../effects/sections/shop.js'
import colors from '../../effects/sections/colors.css?inline'
import css from '../../effects/sections/shop.css?inline'
// Everything the layouts use.
import '../button.js'
import '../choice.js'
import '../counter.js'
import '../drawer.js'
import '../empty.js'
import '../fold.js'
import '../footer.js'
import '../header.js'
import '../range.js'
import '../segment.js'
import '../stepper.js'
import '../toast.js'

// The type of a whole site is in its own file, so it stays weaker than the sections inside.
registerFormEffect('rdev-shop', '', connectShop, Base => class extends Base {
  #goods
  get goods() { return this.#goods }
  set goods(value) {
    this.#goods = value
    // Read again with the new things.
    if (this.isConnected) { this.disconnectedCallback(); super.connectedCallback() }
  }
  connectedCallback() {
    // Set before the element was ready.
    if (Object.hasOwn(this, 'goods')) { this.#goods = this.goods; delete this.goods }
    super.connectedCallback()
  }
}, (colors + css).replaceAll('rdev-section', 'rdev-shop'))
