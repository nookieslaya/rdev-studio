import {registerFormEffect} from './register-form.js'
import {connectButton} from '../effects/button.js'
import {setup} from '../effects/trace/trace.js'
import css from '../effects/trace/trace.css?inline'

registerFormEffect('rdev-trace', css, host => connectButton(host, setup))
