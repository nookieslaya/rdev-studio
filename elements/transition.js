import {registerFormEffect} from './register-form.js'
import {connectInterface} from '../effects/interface.js'
import {setup} from '../effects/transition/transition.js'
import css from '../effects/transition/transition.css?inline'
import look from '../effects/transition/look.css?inline'

registerFormEffect('rdev-transition', css, host => connectInterface(host, setup), undefined, look)
