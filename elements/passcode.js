import {registerPart} from './register-part.js'
import {setup} from '../effects/passcode/passcode.js'
import css from '../effects/passcode/passcode.css?inline'

registerPart('rdev-passcode', css, 'input', ['letters'], setup)
