import { registerFormEffect } from './register-form.js'
import { Peek } from '../effects/peek/peek.js'
import css from '../effects/peek/peek.css?inline'

registerFormEffect('rdev-peek', css, null, Peek)
