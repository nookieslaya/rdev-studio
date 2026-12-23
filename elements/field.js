import {registerBasic} from './register-basic.js'
import {connectField} from '../effects/field/field.js'
import error from '../effects/error.css?inline'
import css from '../effects/field/field.css?inline'

registerBasic('field', css + error, connectField)
