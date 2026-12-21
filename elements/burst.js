import {registerFormEffect} from './register-form.js'
import {connectButton} from '../effects/button.js'
import {setup} from '../effects/burst/burst.js'
import css from '../effects/burst/burst.css?inline'

registerFormEffect('rdev-burst', css, host => connectButton(host, setup))
