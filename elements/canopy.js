import {registerFormEffect} from './register-form.js'
import {connectCanopy} from '../effects/canopy/canopy.js'
import css from '../effects/canopy/canopy.css?inline'

registerFormEffect('rdev-canopy', css, connectCanopy)
