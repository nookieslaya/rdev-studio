import {registerFormEffect} from './register-form.js'
import {connectField} from '../effects/interface.js'
import {extend} from '../effects/range/range.js'
import css from '../effects/range/range.css?inline'

registerFormEffect('rdev-range', css, connectField, extend)
