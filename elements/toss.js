import { registerFormEffect } from './register-form.js'
import { Toss } from '../effects/toss/toss.js'
import css from '../effects/toss/toss.css?inline'

registerFormEffect('rdev-toss', css, null, Toss)
