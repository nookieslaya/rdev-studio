import {registerFormEffect} from './register-form.js'
import {squish} from '../effects/squish/squish.js'
import css from '../effects/squish/squish.css?inline'
import look from '../effects/squish/look.css?inline'

registerFormEffect('rdev-squish', css, null, squish, look)
