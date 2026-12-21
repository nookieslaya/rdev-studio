import './press-button.js'
import {registerFormEffect} from './register-form.js'
import {connectInterface} from '../effects/interface.js'
import {setup} from '../effects/toast/toast.js'
import css from '../effects/toast/toast.css?inline'

registerFormEffect('rdev-toast', css, host => connectInterface(host, setup))
