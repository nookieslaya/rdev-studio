import {registerFormEffect} from './register-form.js'
import {connectButton} from '../effects/button.js'
import {setup} from '../effects/shine/shine.js'
import css from '../effects/shine/shine.css?inline'

registerFormEffect('rdev-shine', css, host => connectButton(host, setup))
