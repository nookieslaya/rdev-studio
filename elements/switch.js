import {registerFormEffect} from './register-form.js'
import {connectInterface} from '../effects/interface.js'
import {setup} from '../effects/switch/switch.js'
import css from '../effects/switch/switch.css?inline'

registerFormEffect('rdev-switch', css, host => connectInterface(host, setup))
