import {registerFormEffect} from './register-form.js'
import {connectExpand} from '../effects/expand/expand.js'
import css from '../effects/expand/expand.css?inline'
import look from '../effects/expand/look.css?inline'

registerFormEffect('rdev-expand', css, connectExpand, undefined, look)
