import {registerFormEffect} from './register-form.js'
import {connectSideways} from '../effects/sideways/sideways.js'
import css from '../effects/sideways/sideways.css?inline'

registerFormEffect('rdev-sideways', css, connectSideways)
