import {registerFormEffect} from './register-form.js'
import {connectInterface} from '../effects/interface.js'
import {setup} from '../effects/tabs/tabs.js'
import css from '../effects/tabs/tabs.css?inline'

registerFormEffect('rdev-tabs', css, host => connectInterface(host, setup))
