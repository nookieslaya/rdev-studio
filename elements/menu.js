import {registerFormEffect} from './register-form.js'
import {connectInterface} from '../effects/interface.js'
import {setup} from '../effects/menu/menu.js'
import css from '../effects/menu/menu.css?inline'

registerFormEffect('rdev-menu', css, host => connectInterface(host, setup))
