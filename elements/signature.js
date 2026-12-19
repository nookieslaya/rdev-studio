import {registerFormEffect} from './register-form.js'
import {connectSignature} from '../effects/signature/signature.js'
import css from '../effects/signature/signature.css?inline'

registerFormEffect('rdev-signature', css, connectSignature)
