import { registerFormEffect } from './register-form.js'
import { Wake } from '../effects/wake/wake.js'
import css from '../effects/wake/wake.css?inline'

registerFormEffect('rdev-wake', css, null, Wake)
