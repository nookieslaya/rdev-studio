import {registerFormEffect} from '../register-form.js'
import colors from '../../effects/sections/colors.css?inline'
import shared from '../../effects/sections/section.css?inline'
import css from '../../effects/sections/galleries.css?inline'
// Everything the layouts use.
import '../button.js'
import '../drift.js'
import '../sideways.js'
import '../stack.js'

registerFormEffect('rdev-galleries', '', undefined, undefined, (colors + shared + css).replaceAll('rdev-section', 'rdev-galleries'))
