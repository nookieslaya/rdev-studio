import {registerFormEffect} from './register-form.js'
import {squish} from '../effects/squish/squish.js'
import css from '../effects/squish/squish.css?inline'

registerFormEffect('rdev-squish', css, null, squish)
