import {registerFormEffect} from './register-form.js'
import {connectScale} from '../effects/scale/scale.js'
import css from '../effects/scale/scale.css?inline'

registerFormEffect('rdev-scale', css, connectScale)
