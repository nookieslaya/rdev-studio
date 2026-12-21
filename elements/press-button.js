import {registerFormEffect} from './register-form.js'
import {connectButton} from '../effects/button.js'
import {setup} from '../effects/press-button/press-button.js'
import css from '../effects/press-button/press-button.css?inline'

registerFormEffect('rdev-press-button', css, host => connectButton(host, setup))
