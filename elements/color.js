import {registerFormEffect} from './register-form.js'
import {connectField} from '../effects/interface.js'
import {extend} from '../effects/color/color.js'
import css from '../effects/color/color.css?inline'

registerFormEffect('rdev-color', css, connectField, extend)
