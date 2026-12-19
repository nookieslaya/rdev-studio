import {registerFormEffect} from './register-form.js'
import css from '../effects/receipt/receipt.css?inline'

registerFormEffect('rdev-receipt', css, host => {
  if (!host.hasAttribute('role')) host.setAttribute('role', 'status')
})
