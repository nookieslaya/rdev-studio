import {registerFormEffect} from './register-form.js'
import {connectInterface} from '../effects/interface.js'
import {setup} from '../effects/progress/progress.js'
import css from '../effects/progress/progress.css?inline'

registerFormEffect('rdev-progress', css, host => connectInterface(host, setup))
