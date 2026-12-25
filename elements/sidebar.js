import { registerFormEffect } from './register-form.js'
import { connectSidebar } from '../effects/sidebar/sidebar.js'
import css from '../effects/sidebar/sidebar.css?inline'
import look from '../effects/sidebar/look.css?inline'

registerFormEffect(
  'rdev-sidebar',
  css,
  connectSidebar,
  (Base) =>
    class extends Base {
      get rail() {
        return this.hasAttribute('rail')
      }
      set rail(value) {
        this.toggleAttribute('rail', value === '' || !!value)
      }
    },
  look,
)
