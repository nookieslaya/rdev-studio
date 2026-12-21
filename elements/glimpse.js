import { registerFormEffect } from './register-form.js'
import { Glimpse } from '../effects/glimpse/glimpse.js'
import css from '../effects/glimpse/glimpse.css?inline'

registerFormEffect('rdev-glimpse', css, null, Glimpse)
