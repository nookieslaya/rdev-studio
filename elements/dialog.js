import {registerFormEffect} from './register-form.js'
import {connectInterface} from '../effects/interface.js'
import {setup} from '../effects/dialog/dialog.js'
import css from '../effects/dialog/dialog.css?inline'

registerFormEffect('rdev-dialog', css, host => connectInterface(host, setup))
