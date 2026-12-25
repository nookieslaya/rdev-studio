import {registerFormEffect} from './register-form.js'
import {connectButton} from '../effects/button.js'
import {setup} from '../effects/segment/segment.js'
import css from '../effects/segment/segment.css?inline'
import look from '../effects/segment/look.css?inline'

registerFormEffect('rdev-segment', css, host => connectButton(host, setup), undefined, look)
