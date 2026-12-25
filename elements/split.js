import {registerFormEffect} from './register-form.js'
import {connectSplit} from '../effects/split/split.js'
import css from '../effects/split/split.css?inline'
import look from '../effects/split/look.css?inline'

registerFormEffect('rdev-split', css, connectSplit, undefined, look)
