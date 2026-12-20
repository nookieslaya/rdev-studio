import {registerFormEffect} from './register-form.js'
import {connectSpill} from '../effects/spill/spill.js'
import css from '../effects/spill/spill.css?inline'

registerFormEffect('rdev-spill', css, connectSpill)
