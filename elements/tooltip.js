import {registerFormEffect} from './register-form.js'
import {connectInterface} from '../effects/interface.js'
import {setup} from '../effects/tooltip/tooltip.js'
import css from '../effects/tooltip/tooltip.css?inline'

registerFormEffect('rdev-tooltip', css, host => connectInterface(host, setup))
