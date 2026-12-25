import { registerFormEffect } from './register-form.js'
import { Trail } from '../effects/trail/trail.js'
import css from '../effects/trail/trail.css?inline'
import look from '../effects/trail/look.css?inline'

registerFormEffect('rdev-trail', css, null, Trail, look)
