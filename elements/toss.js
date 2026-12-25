import { registerFormEffect } from './register-form.js'
import { Toss } from '../effects/toss/toss.js'
import css from '../effects/toss/toss.css?inline'
import look from '../effects/toss/look.css?inline'

registerFormEffect('rdev-toss', css, null, Toss, look)
