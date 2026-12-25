import { registerFormEffect } from './register-form.js'
import { Tug } from '../effects/tug/tug.js'
import css from '../effects/tug/tug.css?inline'
import look from '../effects/tug/look.css?inline'

registerFormEffect('rdev-tug', css, null, Tug, look)
