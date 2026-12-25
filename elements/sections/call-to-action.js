import {registerFormEffect} from '../register-form.js'
import colors from '../../effects/sections/colors.css?inline'
import shared from '../../effects/sections/section.css?inline'
import css from '../../effects/sections/call-to-action.css?inline'
// Everything the layouts use.
import '../aurora.js'
import '../board.js'
import '../button.js'
import '../field.js'

registerFormEffect('rdev-call-to-action', '', undefined, undefined, (colors + shared + css).replaceAll('rdev-section', 'rdev-call-to-action'))
