import {registerPart} from './register-part.js'
import {setup} from '../effects/combobox/combobox.js'
import css from '../effects/combobox/combobox.css?inline'

registerPart('rdev-combobox', css, 'select', ['placeholder', 'clear-label', 'results-label', 'empty-label'], setup)
