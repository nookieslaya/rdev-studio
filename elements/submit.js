import {registerFormEffect} from './register-form.js'
import {connectButton} from '../effects/button.js'
import {setup} from '../effects/submit/submit.js'
import css from '../effects/submit/submit.css?inline'

registerFormEffect('rdev-submit', css, host => connectButton(host, setup))
