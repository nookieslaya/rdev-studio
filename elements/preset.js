import {registerFormEffect} from './register-form.js'
import {connectPreset} from '../effects/preset/preset.js'
import css from '../effects/preset/preset.css?inline'
// Everything inside the form.
import './field.js'
import './file-drop.js'
import './receipt.js'
import './scale.js'
import './signature.js'

registerFormEffect('rdev-preset', '', connectPreset, undefined, css)
