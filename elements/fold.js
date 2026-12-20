import {registerFormEffect} from './register-form.js'
import {connectFold} from '../effects/fold/fold.js'
import css from '../effects/fold/fold.css?inline'

registerFormEffect('rdev-fold', css, connectFold)
