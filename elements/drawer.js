import {registerFormEffect} from './register-form.js'
import {connectInterface} from '../effects/interface.js'
import {setup} from '../effects/drawer/drawer.js'
import css from '../effects/drawer/drawer.css?inline'
import look from '../effects/drawer/look.css?inline'

registerFormEffect('rdev-drawer', css, host => connectInterface(host, setup), undefined, look)
