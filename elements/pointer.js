import { registerFormEffect } from './register-form.js'
import { Pointer } from '../effects/pointer/pointer.js'
import css from '../effects/pointer/pointer.css?inline'
import look from '../effects/pointer/look.css?inline'

registerFormEffect('rdev-pointer', css, null, Pointer, look)
