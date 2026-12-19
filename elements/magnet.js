import {registerFormEffect} from './register-form.js'
import {connectMagnet} from '../effects/magnet/magnet.js'
import css from '../effects/magnet/magnet.css?inline'

registerFormEffect('rdev-magnet', css, connectMagnet)
