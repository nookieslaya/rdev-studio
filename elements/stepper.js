import {registerPart} from './register-part.js'
import {setup} from '../effects/stepper/stepper.js'
import css from '../effects/stepper/stepper.css?inline'

registerPart('rdev-stepper', css, 'input', ['less-label', 'more-label'], setup)
