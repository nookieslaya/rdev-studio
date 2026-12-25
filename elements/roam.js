import { registerFormEffect } from './register-form.js'
import { Roam } from '../effects/roam/roam.js'
import css from '../effects/roam/roam.css?inline'
import look from '../effects/roam/look.css?inline'

registerFormEffect('rdev-roam', css, null, Roam, look)
