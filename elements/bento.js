import { registerFormEffect } from './register-form.js'
import { connectBento } from '../effects/bento/bento.js'
import css from '../effects/bento/bento.css?inline'
import look from '../effects/bento/look.css?inline'

registerFormEffect(
  'rdev-bento',
  css,
  connectBento,
  (Base) =>
    class extends Base {
      get open() {
        const raw = this.getAttribute('open')
        return raw?.trim() && Number.isInteger(+raw) && this.children[+raw]?.querySelector('button') ? +raw : -1
      }
      set open(value) {
        if (value == null || value === -1) this.removeAttribute('open')
        else this.setAttribute('open', value)
      }
    },
  look,
)
