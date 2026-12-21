import {registerFormEffect} from './register-form.js'
import {connectButton} from '../effects/button.js'
import {setup} from '../effects/hold/hold.js'
import css from '../effects/hold/hold.css?inline'

registerFormEffect('rdev-hold', css, host => connectButton(host, setup))
