import {registerFormEffect} from './register-form.js'
import {connectButton} from '../effects/button.js'
import {setup} from '../effects/morph/morph.js'
import css from '../effects/morph/morph.css?inline'

registerFormEffect('rdev-morph', css, host => connectButton(host, setup))
