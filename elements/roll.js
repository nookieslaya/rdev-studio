import {registerFormEffect} from './register-form.js'
import {connectButton} from '../effects/button.js'
import {setup} from '../effects/roll/roll.js'
import css from '../effects/roll/roll.css?inline'

registerFormEffect('rdev-roll', css, host => connectButton(host, setup))
